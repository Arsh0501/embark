package com.wissen.employee.onboarding.portal.eos.repository;

import com.wissen.employee.onboarding.portal.eos.entity.OffboardingRequest;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface OffboardingRepository
        extends JpaRepository<OffboardingRequest, Long> {

    List<OffboardingRequest> findByOrderByInitiatedAtDesc();
}
