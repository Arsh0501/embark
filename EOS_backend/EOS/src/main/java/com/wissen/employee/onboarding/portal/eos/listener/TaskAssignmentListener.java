package com.wissen.employee.onboarding.portal.eos.listener;

import com.wissen.employee.onboarding.portal.eos.entity.OnboardingProcess;
import com.wissen.employee.onboarding.portal.eos.entity.WorkflowTask;
import com.wissen.employee.onboarding.portal.eos.repository.OnboardingProcessRepository;
import com.wissen.employee.onboarding.portal.eos.repository.WorkflowTaskRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.flowable.engine.delegate.TaskListener;
import org.flowable.task.service.delegate.DelegateTask;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
@Slf4j
public class TaskAssignmentListener implements TaskListener {

    private final OnboardingProcessRepository processRepository;
    private final WorkflowTaskRepository workflowTaskRepository;

    @Override
    public void notify(DelegateTask delegateTask) {
        String processInstanceId = delegateTask.getProcessInstanceId();

        OnboardingProcess process = processRepository.findByProcessInstanceId(processInstanceId).orElse(null);
        if (process == null) {
            log.warn("No onboarding process found for instance {}", processInstanceId);
            return;
        }

        WorkflowTask workflowTask = WorkflowTask.builder()
                .employeeId(process.getEmployeeId())
                .processInstanceId(processInstanceId)
                .taskId(delegateTask.getId())
                .taskName(delegateTask.getName())
                .status("IN_PROGRESS")
                .build();

        workflowTaskRepository.save(workflowTask);
        log.info("Task '{}' saved for employee {}", delegateTask.getName(), process.getEmployeeId());
    }
}
