package com.wissen.employee.onboarding.portal.eos.service.impl;

import com.wissen.employee.onboarding.portal.eos.audit.AuditService;
import com.wissen.employee.onboarding.portal.eos.dto.department.DepartmentRequestDTO;
import com.wissen.employee.onboarding.portal.eos.dto.department.DepartmentResponseDTO;
import com.wissen.employee.onboarding.portal.eos.entity.Department;
import com.wissen.employee.onboarding.portal.eos.exception.DuplicateResourceException;
import com.wissen.employee.onboarding.portal.eos.exception.ResourceNotFoundException;
import com.wissen.employee.onboarding.portal.eos.mapper.DepartmentMapper;
import com.wissen.employee.onboarding.portal.eos.repository.DepartmentRepository;
import com.wissen.employee.onboarding.portal.eos.service.DepartmentService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class DepartmentServiceImpl implements DepartmentService {

    private final DepartmentRepository departmentRepository;
    private final DepartmentMapper departmentMapper;
    private final AuditService auditService;

    private String currentUser() {
        var auth = SecurityContextHolder.getContext().getAuthentication();
        return auth != null ? auth.getName() : "system";
    }

    @Override
    public DepartmentResponseDTO createDepartment(DepartmentRequestDTO request) {
        if (departmentRepository.findByName(request.getName()).isPresent()) {
            throw new DuplicateResourceException("Department '" + request.getName() + "' already exists");
        }
        Department department = departmentMapper.toEntity(request);
        Department saved = departmentRepository.save(department);
        auditService.log("CREATE", "DEPARTMENT", saved.getId(), currentUser(),
                "Created department: " + saved.getName());
        return departmentMapper.toResponseDTO(saved);
    }

    @Override
    public List<DepartmentResponseDTO> getAllDepartments() {
        return departmentMapper.toResponseDTOList(departmentRepository.findAll());
    }

    @Override
    public DepartmentResponseDTO getDepartmentById(Long id) {
        Department department = departmentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Department not found with id: " + id));
        return departmentMapper.toResponseDTO(department);
    }

    @Override
    public DepartmentResponseDTO updateDepartment(Long id, DepartmentRequestDTO request) {
        Department department = departmentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Department not found with id: " + id));
        String oldName = department.getName();
        department.setName(request.getName());
        Department updated = departmentRepository.save(department);
        auditService.log("UPDATE", "DEPARTMENT", id, currentUser(),
                "Renamed department from '" + oldName + "' to '" + updated.getName() + "'");
        return departmentMapper.toResponseDTO(updated);
    }

    @Override
    public void deleteDepartment(Long id) {
        if (!departmentRepository.existsById(id)) {
            throw new ResourceNotFoundException("Department not found with id: " + id);
        }
        Department department = departmentRepository.findById(id).orElse(null);
        String name = department != null ? department.getName() : "unknown";
        departmentRepository.deleteById(id);
        auditService.log("DELETE", "DEPARTMENT", id, currentUser(),
                "Deleted department: " + name);
    }
}
