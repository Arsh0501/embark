package com.wissen.employee.onboarding.portal.eos.repository;

import com.wissen.employee.onboarding.portal.eos.entity.Department;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface DepartmentRepository
        extends JpaRepository<Department, Long> {

    Optional<Department> findByName(
            String name
    );
}