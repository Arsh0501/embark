package com.wissen.employee.onboarding.portal.eos.repository;

import com.wissen.employee.onboarding.portal.eos.entity.ESignatureRequest;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ESignatureRepository extends JpaRepository<ESignatureRequest, Long> {
    List<ESignatureRequest> findByEmployeeId(Long employeeId);
    List<ESignatureRequest> findByOrderBySentAtDesc();
}
