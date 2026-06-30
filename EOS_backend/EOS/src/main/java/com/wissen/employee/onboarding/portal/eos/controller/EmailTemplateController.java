package com.wissen.employee.onboarding.portal.eos.controller;

import com.wissen.employee.onboarding.portal.eos.dto.EmailTemplateDTO;
import com.wissen.employee.onboarding.portal.eos.entity.EmailTemplate;
import com.wissen.employee.onboarding.portal.eos.exception.ResourceNotFoundException;
import com.wissen.employee.onboarding.portal.eos.repository.EmailTemplateRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/email-templates")
@RequiredArgsConstructor
public class EmailTemplateController {

    private final EmailTemplateRepository emailTemplateRepository;

    @GetMapping
    @PreAuthorize("hasRole('ADMIN') or hasRole('HR')")
    public ResponseEntity<List<EmailTemplateDTO>> getAll() {
        return ResponseEntity.ok(emailTemplateRepository.findAll().stream()
                .map(this::toDTO).toList());
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN') or hasRole('HR')")
    public ResponseEntity<EmailTemplateDTO> getById(@PathVariable Long id) {
        EmailTemplate template = emailTemplateRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Template not found"));
        return ResponseEntity.ok(toDTO(template));
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<EmailTemplateDTO> create(@RequestBody EmailTemplateDTO dto) {
        EmailTemplate template = EmailTemplate.builder()
                .name(dto.getName())
                .subject(dto.getSubject())
                .body(dto.getBody())
                .variables(dto.getVariables())
                .build();
        template = emailTemplateRepository.save(template);
        return ResponseEntity.ok(toDTO(template));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<EmailTemplateDTO> update(
            @PathVariable Long id,
            @RequestBody EmailTemplateDTO dto
    ) {
        EmailTemplate template = emailTemplateRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Template not found"));
        template.setName(dto.getName());
        template.setSubject(dto.getSubject());
        template.setBody(dto.getBody());
        template.setVariables(dto.getVariables());
        template = emailTemplateRepository.save(template);
        return ResponseEntity.ok(toDTO(template));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        emailTemplateRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }

    private EmailTemplateDTO toDTO(EmailTemplate t) {
        return EmailTemplateDTO.builder()
                .id(t.getId()).name(t.getName()).subject(t.getSubject())
                .body(t.getBody()).variables(t.getVariables())
                .createdAt(t.getCreatedAt()).updatedAt(t.getUpdatedAt())
                .build();
    }
}
