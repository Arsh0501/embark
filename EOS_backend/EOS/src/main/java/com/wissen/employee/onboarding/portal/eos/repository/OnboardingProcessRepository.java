package com.wissen.employee.onboarding.portal.eos.repository;

import com.wissen.employee.onboarding.portal.eos.entity.OnboardingProcess;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface OnboardingProcessRepository
        extends JpaRepository<OnboardingProcess, Long> {

    Optional<OnboardingProcess> findByEmployeeId(Long employeeId);

    Optional<OnboardingProcess> findByProcessInstanceId(String processInstanceId);

    List<OnboardingProcess> findByStatus(String status);

    long countByStatus(String status);

    List<OnboardingProcess> findByStartedAtBetween(LocalDateTime start, LocalDateTime end);
}
