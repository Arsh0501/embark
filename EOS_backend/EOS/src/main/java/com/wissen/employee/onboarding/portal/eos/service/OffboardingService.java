package com.wissen.employee.onboarding.portal.eos.service;

import com.wissen.employee.onboarding.portal.eos.dto.employee.OffboardingRequestDTO;

import java.util.List;

public interface OffboardingService {
    OffboardingRequestDTO initiateOffboarding(Long employeeId, String reason, String initiatedBy);
    OffboardingRequestDTO completeClearance(Long requestId, String section, String clearedBy);
    List<OffboardingRequestDTO> getAllRequests();
}
