package com.wissen.employee.onboarding.portal.eos.service.impl;

import com.wissen.employee.onboarding.portal.eos.dto.document.DocumentCategoryDTO;
import com.wissen.employee.onboarding.portal.eos.dto.document.DocumentResponseDTO;
import com.wissen.employee.onboarding.portal.eos.dto.document.DocumentTemplateDTO;
import com.wissen.employee.onboarding.portal.eos.dto.document.VerificationDTO;

import com.wissen.employee.onboarding.portal.eos.entity.Document;
import com.wissen.employee.onboarding.portal.eos.entity.DocumentCategory;
import com.wissen.employee.onboarding.portal.eos.entity.DocumentTemplate;
import com.wissen.employee.onboarding.portal.eos.entity.Employee;
import com.wissen.employee.onboarding.portal.eos.entity.User;

import com.wissen.employee.onboarding.portal.eos.exception.ResourceNotFoundException;

import com.wissen.employee.onboarding.portal.eos.repository.DocumentCategoryRepository;
import com.wissen.employee.onboarding.portal.eos.repository.DocumentRepository;
import com.wissen.employee.onboarding.portal.eos.repository.DocumentTemplateRepository;
import com.wissen.employee.onboarding.portal.eos.repository.EmployeeRepository;
import com.wissen.employee.onboarding.portal.eos.repository.UserRepository;

import com.wissen.employee.onboarding.portal.eos.service.DocumentService;
import com.wissen.employee.onboarding.portal.eos.service.NotificationService;
import lombok.RequiredArgsConstructor;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.net.MalformedURLException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class DocumentServiceImpl implements DocumentService {

    private final DocumentRepository documentRepository;
    private final EmployeeRepository employeeRepository;
    private final UserRepository userRepository;
    private final DocumentCategoryRepository documentCategoryRepository;
    private final DocumentTemplateRepository documentTemplateRepository;
    private final NotificationService notificationService;

    private static final String UPLOAD_DIR = "uploads/";

    @Override
    public DocumentResponseDTO uploadDocument(
            String documentName, Long employeeId, MultipartFile file,
            LocalDate expiryDate, Long categoryId
    ) {
        Employee employee = employeeRepository.findById(employeeId)
                .orElseThrow(() -> new ResourceNotFoundException("Employee not found"));
        try {
            String uniqueFileName = UUID.randomUUID() + "_" + file.getOriginalFilename();
            Path filePath = Paths.get(UPLOAD_DIR, uniqueFileName);
            Files.createDirectories(filePath.getParent());
            Files.write(filePath, file.getBytes());

            Document document = Document.builder()
                    .documentName(documentName)
                    .fileName(uniqueFileName)
                    .fileType(file.getContentType())
                    .filePath(filePath.toString())
                    .verificationStatus("PENDING")
                    .employee(employee)
                    .expiryDate(expiryDate)
                    .categoryId(categoryId)
                    .build();

            Document savedDocument = documentRepository.save(document);
            return mapToResponse(savedDocument);
        } catch (IOException ex) {
            throw new RuntimeException("File upload failed");
        }
    }

    @Override
    public List<DocumentResponseDTO> getEmployeeDocuments(Long employeeId) {
        Employee employee = employeeRepository.findById(employeeId)
                .orElseThrow(() -> new ResourceNotFoundException("Employee not found"));
        return documentRepository.findByEmployee(employee).stream()
                .map(this::mapToResponse).toList();
    }

    @Override
    public List<DocumentResponseDTO> getAllDocuments() {
        return documentRepository.findAll().stream()
                .map(this::mapToResponse).toList();
    }

    @Override
    public Resource downloadDocument(Long documentId) {
        Document document = documentRepository.findById(documentId)
                .orElseThrow(() -> new ResourceNotFoundException("Document not found"));
        try {
            Path path = Paths.get(document.getFilePath());
            Resource resource = new UrlResource(path.toUri());
            if (resource.exists()) return resource;
            throw new RuntimeException("File not found");
        } catch (MalformedURLException ex) {
            throw new RuntimeException("Error downloading file");
        }
    }

    @Override
    public DocumentResponseDTO verifyDocument(Long documentId, VerificationDTO request) {
        Document document = documentRepository.findById(documentId)
                .orElseThrow(() -> new ResourceNotFoundException("Document not found"));
        document.setVerificationStatus(request.getStatus());
        Document updated = documentRepository.save(document);

        // Admin action -> notify the owning employee of the verification outcome.
        Employee owner = updated.getEmployee();
        if (owner != null && owner.getUser() != null) {
            boolean approved = "VERIFIED".equalsIgnoreCase(request.getStatus())
                    || "APPROVED".equalsIgnoreCase(request.getStatus());
            notificationService.createNotification(
                    owner.getUser().getId(),
                    approved ? "Document Verified" : "Document Rejected",
                    "Your document '" + updated.getDocumentName() + "' was "
                            + (approved ? "verified." : "rejected. Please re-upload or contact HR."),
                    approved ? "SUCCESS" : "ERROR"
            );
        }
        return mapToResponse(updated);
    }

    @Override
    public void deleteDocument(Long documentId) {
        Document document = documentRepository.findById(documentId)
                .orElseThrow(() -> new ResourceNotFoundException("Document not found"));
        documentRepository.delete(document);
    }

    @Override
    public void bulkDelete(List<Long> ids) {
        documentRepository.deleteAllById(ids);
    }

    @Override
    public List<DocumentResponseDTO> getMyDocuments(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        Employee employee = employeeRepository.findByUserId(user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Employee not found"));
        return documentRepository.findByEmployee(employee).stream()
                .map(this::mapToResponse).toList();
    }

    @Override
    public DocumentResponseDTO uploadMyDocument(
            String email, String documentName, MultipartFile file,
            LocalDate expiryDate, Long categoryId
    ) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        Employee employee = employeeRepository.findByUserId(user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Employee not found"));
        DocumentResponseDTO result = uploadDocument(documentName, employee.getId(), file, expiryDate, categoryId);

        // Employee action -> notify admins/HR so they can verify it.
        String empName = employee.getFirstName() + " " + employee.getLastName();
        notificationService.notifyAdminsAndHR(
                "Document Uploaded",
                empName + " uploaded a document: " + documentName,
                "INFO"
        );
        return result;
    }

    @Override
    public List<DocumentCategoryDTO> getAllCategories() {
        return documentCategoryRepository.findAll().stream()
                .map(c -> DocumentCategoryDTO.builder()
                        .id(c.getId()).name(c.getName()).description(c.getDescription()).build())
                .toList();
    }

    @Override
    public DocumentCategoryDTO createCategory(DocumentCategoryDTO dto) {
        DocumentCategory category = DocumentCategory.builder()
                .name(dto.getName()).description(dto.getDescription()).build();
        category = documentCategoryRepository.save(category);
        return DocumentCategoryDTO.builder()
                .id(category.getId()).name(category.getName()).description(category.getDescription()).build();
    }

    @Override
    public void deleteCategory(Long id) {
        documentCategoryRepository.deleteById(id);
    }

    @Override
    public List<DocumentTemplateDTO> getAllTemplates() {
        return documentTemplateRepository.findAll().stream()
                .map(this::mapToTemplateDTO)
                .collect(Collectors.toList());
    }

    @Override
    public DocumentTemplateDTO createTemplate(DocumentTemplateDTO dto, String createdBy) {
        DocumentTemplate template = DocumentTemplate.builder()
                .name(dto.getName()).description(dto.getDescription())
                .categoryId(dto.getCategoryId()).content(dto.getContent())
                .createdBy(createdBy).build();
        template = documentTemplateRepository.save(template);
        return mapToTemplateDTO(template);
    }

    @Override
    public DocumentTemplateDTO updateTemplate(Long id, DocumentTemplateDTO dto) {
        DocumentTemplate template = documentTemplateRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Template not found"));
        template.setName(dto.getName());
        template.setDescription(dto.getDescription());
        template.setCategoryId(dto.getCategoryId());
        template.setContent(dto.getContent());
        template = documentTemplateRepository.save(template);
        return mapToTemplateDTO(template);
    }

    @Override
    public void deleteTemplate(Long id) {
        documentTemplateRepository.deleteById(id);
    }

    private DocumentTemplateDTO mapToTemplateDTO(DocumentTemplate t) {
        String categoryName = null;
        if (t.getCategoryId() != null) {
            categoryName = documentCategoryRepository.findById(t.getCategoryId())
                    .map(DocumentCategory::getName).orElse(null);
        }
        return DocumentTemplateDTO.builder()
                .id(t.getId()).name(t.getName()).description(t.getDescription())
                .categoryId(t.getCategoryId()).categoryName(categoryName)
                .content(t.getContent()).createdBy(t.getCreatedBy()).createdAt(t.getCreatedAt())
                .build();
    }

    private DocumentResponseDTO mapToResponse(Document document) {
        String categoryName = null;
        if (document.getCategoryId() != null) {
            categoryName = documentCategoryRepository.findById(document.getCategoryId())
                    .map(DocumentCategory::getName).orElse(null);
        }
        String employeeName = document.getEmployee() != null
                ? document.getEmployee().getFirstName() + " " + document.getEmployee().getLastName()
                : null;
        return DocumentResponseDTO.builder()
                .id(document.getId())
                .documentName(document.getDocumentName())
                .fileName(document.getFileName())
                .fileType(document.getFileType())
                .verificationStatus(document.getVerificationStatus())
                .employeeId(document.getEmployee() != null ? document.getEmployee().getId() : null)
                .employeeName(employeeName)
                .expiryDate(document.getExpiryDate())
                .categoryId(document.getCategoryId())
                .categoryName(categoryName)
                .build();
    }
}
