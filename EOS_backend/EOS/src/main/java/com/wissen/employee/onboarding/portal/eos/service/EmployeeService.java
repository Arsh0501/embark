package com.wissen.employee.onboarding.portal.eos.service;

import com.wissen.employee.onboarding.portal.eos.dto.employee.EmployeeProfileUpdateDTO;
import com.wissen.employee.onboarding.portal.eos.dto.employee.EmployeeRequestDTO;
import com.wissen.employee.onboarding.portal.eos.dto.employee.EmployeeResponseDTO;
import com.wissen.employee.onboarding.portal.eos.dto.employee.OrgChartNodeDTO;
import org.springframework.data.domain.Page;
import java.util.List;

public interface EmployeeService {

    EmployeeResponseDTO createEmployee(
            EmployeeRequestDTO request
    );

    List<EmployeeResponseDTO> getAllEmployees();
    EmployeeResponseDTO getEmployeeById(
            Long id
    );

    EmployeeResponseDTO updateEmployee(
            Long id,
            EmployeeRequestDTO request
    );
    EmployeeResponseDTO completeProfile(
            String email,
            EmployeeProfileUpdateDTO request
    );
    EmployeeResponseDTO getProfile(
            String email
    );

    void deleteEmployee(
            Long id
    );
    EmployeeResponseDTO changeStatus(Long id, String status, String reason);

    List<OrgChartNodeDTO> getOrgChart();

    EmployeeResponseDTO bulkCreateEmployee(String firstName, String lastName, String email, String departmentName, String employmentType);

    Page<EmployeeResponseDTO> searchEmployees(

            String search,

            int page,

            int size,

            String sortBy
    );
}