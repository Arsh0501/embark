package com.wissen.employee.onboarding.portal.eos.repository;

import com.wissen.employee.onboarding.portal.eos.entity.WorkflowTask;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface WorkflowTaskRepository
        extends JpaRepository<WorkflowTask, Long> {

    List<WorkflowTask> findByEmployeeIdOrderByCreatedAtAsc(Long employeeId);

    Optional<WorkflowTask> findByTaskId(String taskId);

    List<WorkflowTask> findByEmployeeIdAndStatus(Long employeeId, String status);

    long countByStatus(String status);
}
