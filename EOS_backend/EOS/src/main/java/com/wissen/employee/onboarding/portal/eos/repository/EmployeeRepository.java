package com.wissen.employee.onboarding.portal.eos.repository;

import com.wissen.employee.onboarding.portal.eos.entity.Employee;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

public interface EmployeeRepository
        extends JpaRepository<Employee, Long> {

    Optional<Employee> findByEmail(
            String email
    );
    Optional<Employee> findByUserId(
            Long userId
    );

    boolean existsByEmail(
            String email
    );
    Page<Employee> findByFirstNameContainingIgnoreCaseOrEmailContainingIgnoreCase(

            String firstName,

            String email,

            Pageable pageable
    );
}