package com.wissen.employee.onboarding.portal.eos.controller;

import com.wissen.employee.onboarding.portal.eos.dto.AuditLogDTO;
import com.wissen.employee.onboarding.portal.eos.entity.AuditLog;
import com.wissen.employee.onboarding.portal.eos.repository.AuditRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/audit")
@RequiredArgsConstructor
public class AuditController {

    private final AuditRepository auditRepository;

    @GetMapping
    @PreAuthorize("hasRole('ADMIN') or hasRole('HR')")
    public ResponseEntity<Page<AuditLogDTO>> getAuditLogs(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "50") int size,
            @RequestParam(required = false) String action,
            @RequestParam(required = false) String entityType,
            @RequestParam(required = false) String performedBy
    ) {
        Sort sort = Sort.by(Sort.Direction.DESC, "timestamp");
        PageRequest pageable = PageRequest.of(page, size, sort);

        Page<AuditLog> logs;
        if (action != null && !action.isEmpty()) {
            logs = auditRepository.findByActionContainingIgnoreCase(action, pageable);
        } else if (entityType != null && !entityType.isEmpty()) {
            logs = auditRepository.findByEntityTypeContainingIgnoreCase(entityType, pageable);
        } else if (performedBy != null && !performedBy.isEmpty()) {
            logs = auditRepository.findByPerformedByContainingIgnoreCase(performedBy, pageable);
        } else {
            logs = auditRepository.findAll(pageable);
        }

        return ResponseEntity.ok(logs.map(this::toDTO));
    }

    @GetMapping("/actions")
    @PreAuthorize("hasRole('ADMIN') or hasRole('HR')")
    public ResponseEntity<Map<String, Long>> getActionSummary() {
        return ResponseEntity.ok(auditRepository.getActionCounts());
    }

    private AuditLogDTO toDTO(AuditLog log) {
        return AuditLogDTO.builder()
                .id(log.getId())
                .action(log.getAction())
                .entityType(log.getEntityType())
                .entityId(log.getEntityId())
                .performedBy(log.getPerformedBy())
                .details(log.getDetails())
                .timestamp(log.getTimestamp())
                .build();
    }
}
