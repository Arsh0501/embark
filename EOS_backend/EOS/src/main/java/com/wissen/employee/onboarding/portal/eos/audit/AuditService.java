package com.wissen.employee.onboarding.portal.eos.audit;

import com.wissen.employee.onboarding.portal.eos.entity.AuditLog;
import com.wissen.employee.onboarding.portal.eos.repository.AuditRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AuditService {

    private final AuditRepository auditRepository;

    public void log(String action, String entityType, Long entityId, String performedBy, String details) {
        AuditLog auditLog = AuditLog.builder()
                .action(action)
                .entityType(entityType)
                .entityId(entityId)
                .performedBy(performedBy)
                .details(details)
                .build();
        auditRepository.save(auditLog);
    }
}
