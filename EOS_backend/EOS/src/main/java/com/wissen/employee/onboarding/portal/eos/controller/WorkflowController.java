package com.wissen.employee.onboarding.portal.eos.controller;

import com.wissen.employee.onboarding.portal.eos.dto.workflow.ApprovalStatsDTO;
import com.wissen.employee.onboarding.portal.eos.dto.workflow.TaskCompleteDTO;
import com.wissen.employee.onboarding.portal.eos.dto.workflow.WorkflowStatusDTO;
import com.wissen.employee.onboarding.portal.eos.service.WorkflowService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/workflow")
@RequiredArgsConstructor
public class WorkflowController {

    private final WorkflowService workflowService;

    @PostMapping("/start/{employeeId}")
    @PreAuthorize("hasRole('ADMIN') or hasRole('HR')")
    public ResponseEntity<String> startOnboardingProcess(
            @PathVariable Long employeeId
    ) {
        String processInstanceId = workflowService.startProcess(employeeId);
        return ResponseEntity.ok("Workflow started. Process ID: " + processInstanceId);
    }

    @GetMapping("/employee/{employeeId}")
    @PreAuthorize("hasRole('ADMIN') or hasRole('HR') or hasRole('MANAGER')")
    public ResponseEntity<WorkflowStatusDTO> getProcessStatus(
            @PathVariable Long employeeId
    ) {
        return ResponseEntity.ok(workflowService.getProcessStatus(employeeId));
    }

    @GetMapping("/my-status")
    @PreAuthorize("hasRole('EMPLOYEE')")
    public ResponseEntity<WorkflowStatusDTO> getMyProcessStatus(Authentication authentication) {
        return ResponseEntity.ok(workflowService.getMyProcessStatus(authentication.getName()));
    }

    @PostMapping("/resubmit")
    @PreAuthorize("hasRole('EMPLOYEE')")
    public ResponseEntity<String> resubmit(Authentication authentication) {
        workflowService.resubmitForReview(authentication.getName());
        return ResponseEntity.ok("Resubmitted for review");
    }

    @GetMapping("/approval-stats")
    @PreAuthorize("hasRole('ADMIN') or hasRole('HR') or hasRole('MANAGER')")
    public ResponseEntity<ApprovalStatsDTO> getApprovalStats() {
        return ResponseEntity.ok(workflowService.getApprovalStats());
    }

    @GetMapping("/active")
    @PreAuthorize("hasRole('ADMIN') or hasRole('HR') or hasRole('MANAGER')")
    public ResponseEntity<List<WorkflowStatusDTO>> getActiveProcesses() {
        return ResponseEntity.ok(workflowService.getAllActiveProcesses());
    }

    @PostMapping("/complete")
    @PreAuthorize("hasRole('ADMIN') or hasRole('HR') or hasRole('MANAGER')")
    public ResponseEntity<String> completeTask(
            @Valid @RequestBody TaskCompleteDTO request,
            Authentication authentication
    ) {
        workflowService.completeTask(request, authentication.getName());
        return ResponseEntity.ok("Task completed successfully");
    }

    @PutMapping("/{taskId}/sla")
    @PreAuthorize("hasRole('ADMIN') or hasRole('HR') or hasRole('MANAGER')")
    public ResponseEntity<Void> setSla(
            @PathVariable String taskId,
            @RequestBody Map<String, String> body
    ) {
        LocalDateTime dueDate = LocalDateTime.parse(body.get("dueDate"));
        workflowService.setTaskDueDate(taskId, dueDate);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/sla-overview")
    @PreAuthorize("hasRole('ADMIN') or hasRole('HR') or hasRole('MANAGER')")
    public ResponseEntity<Map<String, Long>> getSlaOverview() {
        return ResponseEntity.ok(workflowService.getSlaOverview());
    }
}
