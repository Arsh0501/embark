package com.wissen.employee.onboarding.portal.eos.mapper;

import com.wissen.employee.onboarding.portal.eos.dto.department.DepartmentRequestDTO;
import com.wissen.employee.onboarding.portal.eos.dto.department.DepartmentResponseDTO;
import com.wissen.employee.onboarding.portal.eos.entity.Department;
import org.mapstruct.Mapper;

import java.util.List;

@Mapper(componentModel = "spring")
public interface DepartmentMapper {

    DepartmentResponseDTO toResponseDTO(Department department);

    List<DepartmentResponseDTO> toResponseDTOList(List<Department> departments);

    Department toEntity(DepartmentRequestDTO requestDTO);
}
