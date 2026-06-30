package com.wissen.employee.onboarding.portal.eos.repository;

import com.wissen.employee.onboarding.portal.eos.entity.Document;
import com.wissen.employee.onboarding.portal.eos.entity.Employee;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface DocumentRepository
        extends JpaRepository<Document, Long> {

    List<Document> findByEmployee(
            Employee employee
    );

    List<Document> findByEmployeeId(
            Long employeeId
    );
}