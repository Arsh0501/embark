package com.wissen.employee.onboarding.portal.eos.service;

import com.wissen.employee.onboarding.portal.eos.dto.document.DocumentCategoryDTO;
import com.wissen.employee.onboarding.portal.eos.dto.document.DocumentResponseDTO;
import com.wissen.employee.onboarding.portal.eos.dto.document.DocumentTemplateDTO;
import com.wissen.employee.onboarding.portal.eos.dto.document.VerificationDTO;

import org.springframework.web.multipart.MultipartFile;
import org.springframework.core.io.Resource;
import java.time.LocalDate;
import java.util.List;

public interface DocumentService {

    DocumentResponseDTO uploadDocument(
            String documentName, Long employeeId, MultipartFile file,
            LocalDate expiryDate, Long categoryId
    );

    List<DocumentResponseDTO> getAllDocuments();

    List<DocumentResponseDTO> getEmployeeDocuments(Long employeeId);

    Resource downloadDocument(Long documentId);

    DocumentResponseDTO verifyDocument(Long documentId, VerificationDTO request);

    void deleteDocument(Long documentId);

    void bulkDelete(List<Long> ids);

    List<DocumentResponseDTO> getMyDocuments(String email);

    DocumentResponseDTO uploadMyDocument(
            String email, String documentName, MultipartFile file,
            LocalDate expiryDate, Long categoryId
    );

    List<DocumentCategoryDTO> getAllCategories();
    DocumentCategoryDTO createCategory(DocumentCategoryDTO dto);
    void deleteCategory(Long id);

    List<DocumentTemplateDTO> getAllTemplates();
    DocumentTemplateDTO createTemplate(DocumentTemplateDTO dto, String createdBy);
    DocumentTemplateDTO updateTemplate(Long id, DocumentTemplateDTO dto);
    void deleteTemplate(Long id);
}
