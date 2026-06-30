package com.wissen.employee.onboarding.portal.eos.service;

import com.wissen.employee.onboarding.portal.eos.dto.department.DepartmentRequestDTO;
import com.wissen.employee.onboarding.portal.eos.dto.department.DepartmentResponseDTO;

import java.util.List;

public interface DepartmentService {

    DepartmentResponseDTO createDepartment(DepartmentRequestDTO request);

    List<DepartmentResponseDTO> getAllDepartments();

    DepartmentResponseDTO getDepartmentById(Long id);

    DepartmentResponseDTO updateDepartment(Long id, DepartmentRequestDTO request);

    void deleteDepartment(Long id);
}
