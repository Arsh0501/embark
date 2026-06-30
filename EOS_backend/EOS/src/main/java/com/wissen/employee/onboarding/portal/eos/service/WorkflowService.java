package com.wissen.employee.onboarding.portal.eos.service;

import com.wissen.employee.onboarding.portal.eos.dto.workflow.ApprovalStatsDTO;
import com.wissen.employee.onboarding.portal.eos.dto.workflow.TaskCompleteDTO;
import com.wissen.employee.onboarding.portal.eos.dto.workflow.WorkflowStatusDTO;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

public interface WorkflowService {

    String startProcess(Long employeeId);

    WorkflowStatusDTO getProcessStatus(Long employeeId);

    List<WorkflowStatusDTO> getAllActiveProcesses();

    void completeTask(TaskCompleteDTO request, String userEmail);

    /** Employee resubmits their revision-flagged task(s) for re-review. */
    void resubmitForReview(String userEmail);

    WorkflowStatusDTO getMyProcessStatus(String userEmail);

    ApprovalStatsDTO getApprovalStats();

    void setTaskDueDate(String taskId, LocalDateTime dueDate);

    Map<String, Long> getSlaOverview();
}
