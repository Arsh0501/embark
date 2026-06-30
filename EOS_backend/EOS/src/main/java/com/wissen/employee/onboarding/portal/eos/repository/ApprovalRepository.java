package com.wissen.employee.onboarding.portal.eos.repository;

import com.wissen.employee.onboarding.portal.eos.entity.Approval;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDateTime;
import java.util.Optional;

public interface ApprovalRepository
        extends JpaRepository<Approval, Long> {

    Optional<Approval> findByTaskId(String taskId);

    long countByStatus(String status);

    long countByStatusAndCreatedAtBetween(String status, LocalDateTime start, LocalDateTime end);
}
