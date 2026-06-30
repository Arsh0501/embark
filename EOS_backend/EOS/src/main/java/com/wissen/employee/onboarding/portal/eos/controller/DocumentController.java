package com.wissen.employee.onboarding.portal.eos.controller;

import com.wissen.employee.onboarding.portal.eos.dto.document.DocumentCategoryDTO;
import com.wissen.employee.onboarding.portal.eos.dto.document.DocumentResponseDTO;
import com.wissen.employee.onboarding.portal.eos.dto.document.DocumentTemplateDTO;
import com.wissen.employee.onboarding.portal.eos.dto.document.VerificationDTO;

import com.wissen.employee.onboarding.portal.eos.service.DocumentService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.core.io.Resource;

import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseEntity;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;

import org.springframework.web.bind.annotation.*;

import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController

@RequestMapping("/api/documents")

@RequiredArgsConstructor

public class DocumentController {

    private final DocumentService
            documentService;

    @PostMapping("/upload")
    @PreAuthorize(
            "hasRole('ADMIN') or hasRole('HR') or hasRole('MANAGER')"
    )
    public ResponseEntity<DocumentResponseDTO>
    uploadDocument(
            @RequestParam String documentName,
            @RequestParam Long employeeId,
            @RequestParam MultipartFile file,
            @RequestParam(required = false) LocalDate expiryDate,
            @RequestParam(required = false) Long categoryId
    ) {
        return ResponseEntity.ok(
                documentService.uploadDocument(documentName, employeeId, file, expiryDate, categoryId)
        );
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN') or hasRole('HR') or hasRole('MANAGER')")
    public ResponseEntity<List<DocumentResponseDTO>>
    getAllDocuments() {
        return ResponseEntity.ok(
                documentService.getAllDocuments()
        );
    }

    @GetMapping("/employee/{employeeId}")
    @PreAuthorize(
            "hasRole('ADMIN') or hasRole('HR') or hasRole('MANAGER')"
    )
    public ResponseEntity<List<DocumentResponseDTO>>
    getEmployeeDocuments(

            @PathVariable
            Long employeeId

    ) {

        return ResponseEntity.ok(

                documentService.getEmployeeDocuments(
                        employeeId
                )
        );
    }

    @GetMapping("/download/{documentId}")
    @PreAuthorize(
            "hasRole('ADMIN') or hasRole('HR') or hasRole('EMPLOYEE')"
    )
    public ResponseEntity<Resource>
    downloadDocument(

            @PathVariable
            Long documentId

    ) {

        Resource resource =

                documentService
                        .downloadDocument(
                                documentId
                        );

        return ResponseEntity.ok()

                .header(

                        HttpHeaders.CONTENT_DISPOSITION,

                        "attachment; filename=\""

                                + resource.getFilename()

                                + "\""
                )

                .body(resource);
    }

    @PutMapping("/{documentId}/verify")
    @PreAuthorize(
            "hasRole('ADMIN') or hasRole('HR') or hasRole('MANAGER')"
    )
    public ResponseEntity<DocumentResponseDTO>
    verifyDocument(

            @PathVariable
            Long documentId,

            @Valid @RequestBody
            VerificationDTO request

    ) {

        return ResponseEntity.ok(

                documentService.verifyDocument(
                        documentId,
                        request
                )
        );
    }

    @DeleteMapping("/{documentId}")
    @PreAuthorize(
            "hasRole('ADMIN') or hasRole('HR') or hasRole('MANAGER')"
    )
    public ResponseEntity<Void>
    deleteDocument(

            @PathVariable
            Long documentId

    ) {

        documentService.deleteDocument(
                documentId
        );

        return ResponseEntity.noContent().build();
    }

    @GetMapping("/my")
    @PreAuthorize("hasRole('EMPLOYEE')")
    public ResponseEntity<List<DocumentResponseDTO>>
    getMyDocuments(
            Authentication authentication
    ) {
        String email = authentication.getName();
        return ResponseEntity.ok(
                documentService.getMyDocuments(email)
        );
    }

    @PostMapping("/my/upload")
    @PreAuthorize("hasRole('EMPLOYEE')")
    public ResponseEntity<DocumentResponseDTO>
    uploadMyDocument(
            Authentication authentication,
            @RequestParam String documentName,
            @RequestParam MultipartFile file,
            @RequestParam(required = false) LocalDate expiryDate,
            @RequestParam(required = false) Long categoryId
    ) {
        String email = authentication.getName();
        return ResponseEntity.ok(
                documentService.uploadMyDocument(email, documentName, file, expiryDate, categoryId)
        );
    }

    @DeleteMapping("/bulk")
    @PreAuthorize("hasRole('ADMIN') or hasRole('HR')")
    public ResponseEntity<Void> bulkDelete(@RequestBody Map<String, List<Long>> body) {
        documentService.bulkDelete(body.get("ids"));
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/categories")
    @PreAuthorize("hasRole('ADMIN') or hasRole('HR') or hasRole('MANAGER')")
    public ResponseEntity<List<DocumentCategoryDTO>> getCategories() {
        return ResponseEntity.ok(documentService.getAllCategories());
    }

    @PostMapping("/categories")
    @PreAuthorize("hasRole('ADMIN') or hasRole('HR')")
    public ResponseEntity<DocumentCategoryDTO> createCategory(@RequestBody DocumentCategoryDTO dto) {
        return ResponseEntity.ok(documentService.createCategory(dto));
    }

    @DeleteMapping("/categories/{id}")
    @PreAuthorize("hasRole('ADMIN') or hasRole('HR')")
    public ResponseEntity<Void> deleteCategory(@PathVariable Long id) {
        documentService.deleteCategory(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/templates")
    @PreAuthorize("hasRole('ADMIN') or hasRole('HR') or hasRole('MANAGER')")
    public ResponseEntity<List<DocumentTemplateDTO>> getTemplates() {
        return ResponseEntity.ok(documentService.getAllTemplates());
    }

    @PostMapping("/templates")
    @PreAuthorize("hasRole('ADMIN') or hasRole('HR')")
    public ResponseEntity<DocumentTemplateDTO> createTemplate(
            @RequestBody DocumentTemplateDTO dto,
            Authentication authentication
    ) {
        return ResponseEntity.ok(documentService.createTemplate(dto, authentication.getName()));
    }

    @PutMapping("/templates/{id}")
    @PreAuthorize("hasRole('ADMIN') or hasRole('HR')")
    public ResponseEntity<DocumentTemplateDTO> updateTemplate(
            @PathVariable Long id,
            @RequestBody DocumentTemplateDTO dto
    ) {
        return ResponseEntity.ok(documentService.updateTemplate(id, dto));
    }

    @DeleteMapping("/templates/{id}")
    @PreAuthorize("hasRole('ADMIN') or hasRole('HR')")
    public ResponseEntity<Void> deleteTemplate(@PathVariable Long id) {
        documentService.deleteTemplate(id);
        return ResponseEntity.noContent().build();
    }
}
