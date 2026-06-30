package com.wissen.employee.onboarding.portal.eos.repository;

import com.wissen.employee.onboarding.portal.eos.entity.AuditLog;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

public interface AuditRepository
        extends JpaRepository<AuditLog, Long> {

    List<AuditLog> findByOrderByTimestampDesc();

    Page<AuditLog> findByActionContainingIgnoreCase(String action, Pageable pageable);
    Page<AuditLog> findByEntityTypeContainingIgnoreCase(String entityType, Pageable pageable);
    Page<AuditLog> findByPerformedByContainingIgnoreCase(String performedBy, Pageable pageable);

    @Query("SELECT a.action as action, COUNT(a) as cnt FROM AuditLog a GROUP BY a.action")
    List<Object[]> findActionCountsRaw();

    default Map<String, Long> getActionCounts() {
        return findActionCountsRaw().stream()
                .collect(Collectors.toMap(
                        row -> (String) row[0],
                        row -> (Long) row[1]
                ));
    }
}
