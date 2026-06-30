package com.wissen.employee.onboarding.portal.eos.service.impl;

import com.wissen.employee.onboarding.portal.eos.audit.AuditService;
import com.wissen.employee.onboarding.portal.eos.dto.employee.OffboardingRequestDTO;
import com.wissen.employee.onboarding.portal.eos.entity.Employee;
import com.wissen.employee.onboarding.portal.eos.entity.EmployeeStatus;
import com.wissen.employee.onboarding.portal.eos.entity.OffboardingRequest;
import com.wissen.employee.onboarding.portal.eos.repository.EmployeeRepository;
import com.wissen.employee.onboarding.portal.eos.repository.OffboardingRepository;
import com.wissen.employee.onboarding.portal.eos.service.OffboardingService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class OffboardingServiceImpl implements OffboardingService {

    private final OffboardingRepository offboardingRepository;
    private final EmployeeRepository employeeRepository;
    private final AuditService auditService;

    @Override
    @Transactional
    public OffboardingRequestDTO initiateOffboarding(Long employeeId, String reason, String initiatedBy) {
        Employee employee = employeeRepository.findById(employeeId)
                .orElseThrow(() -> new RuntimeException("Employee not found"));

        OffboardingRequest request = OffboardingRequest.builder()
                .employeeId(employeeId)
                .reason(reason)
                .build();
        request = offboardingRepository.save(request);

        auditService.log("OFFBOARDING_INITIATED", "OFFBOARDING", request.getId(), initiatedBy,
                "Offboarding initiated for " + employee.getFirstName() + " " + employee.getLastName() + ". Reason: " + reason);

        return toDTO(request, employee);
    }

    @Override
    @Transactional
    public OffboardingRequestDTO completeClearance(Long requestId, String section, String clearedBy) {
        OffboardingRequest request = offboardingRepository.findById(requestId)
                .orElseThrow(() -> new RuntimeException("Offboarding request not found"));
        Employee employee = employeeRepository.findById(request.getEmployeeId())
                .orElseThrow(() -> new RuntimeException("Employee not found"));

        switch (section.toUpperCase()) {
            case "IT":
                request.setItCleared(true);
                break;
            case "FINANCE":
                request.setFinanceCleared(true);
                break;
            case "HR":
                request.setHrCleared(true);
                break;
            default:
                throw new RuntimeException("Unknown clearance section: " + section);
        }

        auditService.log("CLEARANCE_COMPLETED", "OFFBOARDING", requestId, clearedBy,
                section + " clearance completed for " + employee.getFirstName() + " " + employee.getLastName());

        if (request.getItCleared() && request.getFinanceCleared() && request.getHrCleared()) {
            request.setStatus("COMPLETED");
            request.setCompletedAt(LocalDateTime.now());
            employee.setStatus(EmployeeStatus.TERMINATED);
            employeeRepository.save(employee);
            auditService.log("EMPLOYEE_TERMINATED", "EMPLOYEE", request.getEmployeeId(), clearedBy,
                    "Employee " + employee.getFirstName() + " " + employee.getLastName() + " terminated after offboarding");
        }

        request = offboardingRepository.save(request);
        return toDTO(request, employee);
    }

    @Override
    public List<OffboardingRequestDTO> getAllRequests() {
        return offboardingRepository.findByOrderByInitiatedAtDesc().stream()
                .map(req -> {
                    Employee emp = employeeRepository.findById(req.getEmployeeId()).orElse(null);
                    return toDTO(req, emp);
                })
                .collect(Collectors.toList());
    }

    private OffboardingRequestDTO toDTO(OffboardingRequest req, Employee emp) {
        return OffboardingRequestDTO.builder()
                .id(req.getId())
                .employeeId(req.getEmployeeId())
                .employeeName(emp != null ? emp.getFirstName() + " " + emp.getLastName() : "Unknown")
                .department(emp != null && emp.getDepartment() != null ? emp.getDepartment().getName() : "")
                .reason(req.getReason())
                .status(req.getStatus())
                .itCleared(req.getItCleared())
                .financeCleared(req.getFinanceCleared())
                .hrCleared(req.getHrCleared())
                .initiatedAt(req.getInitiatedAt())
                .completedAt(req.getCompletedAt())
                .build();
    }
}
