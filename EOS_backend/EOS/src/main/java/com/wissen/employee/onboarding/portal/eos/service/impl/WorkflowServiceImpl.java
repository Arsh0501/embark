package com.wissen.employee.onboarding.portal.eos.service.impl;

import com.wissen.employee.onboarding.portal.eos.dto.workflow.ApprovalStatsDTO;
import com.wissen.employee.onboarding.portal.eos.dto.workflow.TaskCompleteDTO;
import com.wissen.employee.onboarding.portal.eos.dto.workflow.TaskInfoDTO;
import com.wissen.employee.onboarding.portal.eos.dto.workflow.WorkflowStatusDTO;
import com.wissen.employee.onboarding.portal.eos.entity.*;
import com.wissen.employee.onboarding.portal.eos.enums.RoleType;
import com.wissen.employee.onboarding.portal.eos.exception.ResourceNotFoundException;
import com.wissen.employee.onboarding.portal.eos.repository.*;
import com.wissen.employee.onboarding.portal.eos.service.NotificationService;
import com.wissen.employee.onboarding.portal.eos.service.WorkflowService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.flowable.engine.RuntimeService;
import org.flowable.engine.TaskService;
import org.flowable.engine.runtime.ProcessInstance;
import org.flowable.task.api.Task;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
@Slf4j
public class WorkflowServiceImpl implements WorkflowService {

    private final RuntimeService runtimeService;
    private final TaskService taskService;
    private final OnboardingProcessRepository processRepository;
    private final WorkflowTaskRepository workflowTaskRepository;
    private final ApprovalRepository approvalRepository;
    private final EmployeeRepository employeeRepository;
    private final NotificationService notificationService;
    private final UserRepository userRepository;
    private final RoleRepository roleRepository;

    private void notifyAdminHR(String title, String message, String type) {
        roleRepository.findByName(RoleType.ADMIN).ifPresent(adminRole -> {
            List<User> admins = userRepository.findByRole(adminRole);
            for (User u : admins) {
                notificationService.createNotification(u.getId(), title, message, type);
            }
        });
        roleRepository.findByName(RoleType.HR).ifPresent(hrRole -> {
            List<User> hrs = userRepository.findByRole(hrRole);
            for (User u : hrs) {
                notificationService.createNotification(u.getId(), title, message, type);
            }
        });
    }

    private void notifyEmployee(Long employeeId, String title, String message, String type) {
        employeeRepository.findById(employeeId).ifPresent(emp -> {
            if (emp.getUser() != null) {
                notificationService.createNotification(emp.getUser().getId(), title, message, type);
            }
        });
    }

    @Override
    @Transactional
    public String startProcess(Long employeeId) {
        Employee employee = employeeRepository.findById(employeeId)
                .orElseThrow(() -> new ResourceNotFoundException("Employee not found"));

        ProcessInstance processInstance = runtimeService.startProcessInstanceByKey(
                "employeeOnboardingProcess",
                Map.of("employeeId", employeeId)
        );

        OnboardingProcess onboardingProcess = OnboardingProcess.builder()
                .employeeId(employeeId)
                .processInstanceId(processInstance.getId())
                .status("IN_PROGRESS")
                .build();
        processRepository.save(onboardingProcess);

        String empName = employee.getFirstName() + " " + employee.getLastName();
        notifyAdminHR("Onboarding Started", empName + "'s onboarding process has started", "INFO");
        notifyEmployee(employeeId, "Onboarding Started", "Your onboarding process has begun", "SUCCESS");

        log.info("Started onboarding process {} for employee {}", processInstance.getId(), employeeId);
        return processInstance.getId();
    }

    @Override
    public WorkflowStatusDTO getProcessStatus(Long employeeId) {
        OnboardingProcess process = processRepository.findByEmployeeId(employeeId)
                .orElseThrow(() -> new ResourceNotFoundException("No active workflow for employee"));

        Employee employee = employeeRepository.findById(employeeId)
                .orElse(null);

        List<WorkflowTask> persistedTasks = workflowTaskRepository
                .findByEmployeeIdOrderByCreatedAtAsc(employeeId);

        List<Task> activeFlowableTasks = taskService.createTaskQuery()
                .processInstanceId(process.getProcessInstanceId())
                .active()
                .list();

        List<TaskInfoDTO> taskDTOs = new ArrayList<>();

        for (WorkflowTask wt : persistedTasks) {
            Approval approval = approvalRepository.findByTaskId(wt.getTaskId()).orElse(null);
            taskDTOs.add(TaskInfoDTO.builder()
                    .taskId(wt.getTaskId())
                    .taskName(wt.getTaskName())
                    .assignee(wt.getAssignee())
                    .status(wt.getStatus())
                    .createdAt(wt.getCreatedAt())
                    .completedAt(wt.getCompletedAt())
                    .dueDate(wt.getDueDate())
                    .slaStatus(computeSLA(wt.getDueDate(), wt.getStatus()))
                    .approvedBy(approval != null ? approval.getApprovedBy() : null)
                    .comment(approval != null ? approval.getComment() : null)
                    .build());
        }

        for (Task at : activeFlowableTasks) {
            boolean alreadyTracked = persistedTasks.stream()
                    .anyMatch(t -> t.getTaskId().equals(at.getId()));
            if (!alreadyTracked) {
                taskDTOs.add(TaskInfoDTO.builder()
                        .taskId(at.getId())
                        .taskName(at.getName())
                        .assignee(at.getAssignee())
                        .status("IN_PROGRESS")
                        .createdAt(at.getCreateTime() != null
                                ? at.getCreateTime().toInstant().atZone(ZoneId.systemDefault()).toLocalDateTime()
                                : LocalDateTime.now())
                        .build());
            }
        }

        return WorkflowStatusDTO.builder()
                .processId(process.getId())
                .employeeId(employeeId)
                .employeeName(employee != null ? employee.getFirstName() + " " + employee.getLastName() : "")
                .department(employee != null && employee.getDepartment() != null
                        ? employee.getDepartment().getName() : "")
                .status(process.getStatus())
                .startedAt(process.getStartedAt())
                .completedAt(process.getCompletedAt())
                .tasks(taskDTOs)
                .build();
    }

    @Override
    public List<WorkflowStatusDTO> getAllActiveProcesses() {
        List<OnboardingProcess> processes = processRepository.findByStatus("IN_PROGRESS");
        List<WorkflowStatusDTO> result = new ArrayList<>();
        for (OnboardingProcess p : processes) {
            try {
                result.add(getProcessStatus(p.getEmployeeId()));
            } catch (Exception e) {
                log.warn("Skipping process {} for employee {}: {}", p.getId(), p.getEmployeeId(), e.getMessage());
            }
        }
        return result;
    }

    @Override
    @Transactional
    public void completeTask(TaskCompleteDTO request, String userEmail) {
        Task task = taskService.createTaskQuery().taskId(request.getTaskId()).singleResult();
        if (task == null) {
            throw new ResourceNotFoundException("Task not found: " + request.getTaskId());
        }

        String processInstanceId = task.getProcessInstanceId();
        OnboardingProcess process = processRepository.findByProcessInstanceId(processInstanceId)
                .orElseThrow(() -> new ResourceNotFoundException("Onboarding process not found"));

        Long employeeId = process.getEmployeeId();

        WorkflowTask workflowTask = workflowTaskRepository.findByTaskId(request.getTaskId())
                .orElse(null);

        String decision = request.getDecision();

        if (!"APPROVED".equalsIgnoreCase(decision)) {
            // REVISION LOOP: instead of terminating onboarding, send this stage back
            // to the employee to fix and resubmit. The Flowable task is NOT completed,
            // so the process stays parked at this stage until it's approved.
            if (workflowTask == null) {
                workflowTask = WorkflowTask.builder()
                        .employeeId(employeeId)
                        .processInstanceId(processInstanceId)
                        .taskId(request.getTaskId())
                        .taskName(task.getName())
                        .status("NEEDS_REVISION")
                        .build();
            } else {
                workflowTask.setStatus("NEEDS_REVISION");
            }
            workflowTaskRepository.save(workflowTask);

            Approval approval = Approval.builder()
                    .employeeId(employeeId)
                    .taskId(request.getTaskId())
                    .approvedBy(userEmail)
                    .status("REVISION_REQUESTED")
                    .comment(request.getComment())
                    .build();
            approvalRepository.save(approval);

            String empName = employeeRepository.findById(employeeId)
                    .map(e -> e.getFirstName() + " " + e.getLastName()).orElse("Employee");
            String reason = (request.getComment() != null && !request.getComment().isBlank())
                    ? ": " + request.getComment() : "";
            notifyAdminHR("Revision Requested",
                    "Revision requested on " + task.getName() + " for " + empName + " by " + userEmail, "WARNING");
            notifyEmployee(employeeId, "Changes Requested",
                    "Please update your " + task.getName() + " and resubmit" + reason, "WARNING");

            log.info("Revision requested on task {} by {}", request.getTaskId(), userEmail);
            return;
        }

        taskService.complete(request.getTaskId(), Map.of("decision", decision, "comment", request.getComment()));

        if (workflowTask != null) {
            workflowTask.setStatus("COMPLETED");
            workflowTask.setCompletedAt(LocalDateTime.now());
            workflowTask.setAssignee(userEmail);
            workflowTaskRepository.save(workflowTask);
        } else {
            workflowTask = WorkflowTask.builder()
                    .employeeId(employeeId)
                    .processInstanceId(processInstanceId)
                    .taskId(request.getTaskId())
                    .taskName(task.getName())
                    .assignee(userEmail)
                    .status("COMPLETED")
                    .completedAt(LocalDateTime.now())
                    .build();
            workflowTaskRepository.save(workflowTask);
        }

        Approval approval = Approval.builder()
                .employeeId(employeeId)
                .taskId(request.getTaskId())
                .approvedBy(userEmail)
                .status("APPROVED")
                .comment(request.getComment())
                .build();
        approvalRepository.save(approval);

        List<Task> remainingTasks = taskService.createTaskQuery()
                .processInstanceId(processInstanceId)
                .active()
                .list();

        for (Task t : remainingTasks) {
            workflowTaskRepository.findByTaskId(t.getId()).orElseGet(() -> {
                WorkflowTask newTask = WorkflowTask.builder()
                        .employeeId(employeeId)
                        .processInstanceId(processInstanceId)
                        .taskId(t.getId())
                        .taskName(t.getName())
                        .status("IN_PROGRESS")
                        .build();
                return workflowTaskRepository.save(newTask);
            });
        }

        String empName = employeeRepository.findById(employeeId)
                .map(e -> e.getFirstName() + " " + e.getLastName()).orElse("Employee");
        notifyAdminHR("Task Completed", task.getName() + " approved for " + empName + " by " + userEmail, "SUCCESS");
        notifyEmployee(employeeId, "Task Completed", "Your " + task.getName() + " has been approved", "SUCCESS");

        if (remainingTasks.isEmpty()) {
            process.setStatus("COMPLETED");
            process.setCompletedAt(LocalDateTime.now());
            processRepository.save(process);
            notifyAdminHR("Onboarding Completed", empName + " has completed the onboarding process", "SUCCESS");
            notifyEmployee(employeeId, "Onboarding Completed", "Congratulations! Your onboarding is complete", "SUCCESS");
            log.info("Process {} completed", processInstanceId);
        }

        log.info("Task {} completed by {}", request.getTaskId(), userEmail);
    }

    @Override
    @Transactional
    public void setTaskDueDate(String taskId, LocalDateTime dueDate) {
        WorkflowTask wt = workflowTaskRepository.findByTaskId(taskId).orElse(null);
        if (wt != null) {
            wt.setDueDate(dueDate);
            wt.setSlaStatus(computeSLA(dueDate, wt.getStatus()));
            workflowTaskRepository.save(wt);
        } else {
            log.warn("Task {} not found for SLA update", taskId);
        }
    }

    @Override
    public Map<String, Long> getSlaOverview() {
        long overdue = workflowTaskRepository.findAll().stream()
                .filter(t -> "IN_PROGRESS".equals(t.getStatus()) && "OVERDUE".equals(t.getSlaStatus()))
                .count();
        long atRisk = workflowTaskRepository.findAll().stream()
                .filter(t -> "IN_PROGRESS".equals(t.getStatus()) && "AT_RISK".equals(t.getSlaStatus()))
                .count();
        long onTrack = workflowTaskRepository.findAll().stream()
                .filter(t -> "IN_PROGRESS".equals(t.getStatus())
                        && (t.getSlaStatus() == null || "ON_TRACK".equals(t.getSlaStatus())))
                .count();
        return Map.of(
                "overdue", overdue,
                "atRisk", atRisk,
                "onTrack", onTrack
        );
    }

    private String computeSLA(LocalDateTime dueDate, String status) {
        if (dueDate == null || "COMPLETED".equals(status) || "REJECTED".equals(status)) {
            return null;
        }
        LocalDateTime now = LocalDateTime.now();
        if (now.isAfter(dueDate)) return "OVERDUE";
        if (now.plusDays(2).isAfter(dueDate)) return "AT_RISK";
        return "ON_TRACK";
    }

    @Override
    public ApprovalStatsDTO getApprovalStats() {
        long pendingCount = workflowTaskRepository.countByStatus("IN_PROGRESS");
        long rejectedCount = approvalRepository.countByStatus("REJECTED");
        LocalDateTime todayStart = LocalDateTime.now().toLocalDate().atStartOfDay();
        LocalDateTime todayEnd = todayStart.plusDays(1);
        long approvedTodayCount = approvalRepository.countByStatusAndCreatedAtBetween("APPROVED", todayStart, todayEnd);
        return ApprovalStatsDTO.builder()
                .pendingCount(pendingCount)
                .approvedTodayCount(approvedTodayCount)
                .rejectedCount(rejectedCount)
                .build();
    }

    @Override
    @Transactional
    public void resubmitForReview(String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        Employee employee = employeeRepository.findByUserId(user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Employee profile not found"));

        List<WorkflowTask> revisionTasks = workflowTaskRepository
                .findByEmployeeIdOrderByCreatedAtAsc(employee.getId())
                .stream()
                .filter(t -> "NEEDS_REVISION".equals(t.getStatus()))
                .toList();

        if (revisionTasks.isEmpty()) {
            throw new ResourceNotFoundException("No tasks awaiting your revision");
        }

        for (WorkflowTask t : revisionTasks) {
            t.setStatus("IN_PROGRESS");
            workflowTaskRepository.save(t);
        }

        String empName = employee.getFirstName() + " " + employee.getLastName();
        notifyAdminHR("Resubmitted for Review",
                empName + " resubmitted after revision and is ready for re-review", "INFO");
        notifyEmployee(employee.getId(), "Resubmitted",
                "Your updated submission has been sent for review", "SUCCESS");

        log.info("Employee {} resubmitted {} task(s) for review", employee.getId(), revisionTasks.size());
    }

    @Override
    public WorkflowStatusDTO getMyProcessStatus(String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        Employee employee = employeeRepository.findByUserId(user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Employee profile not found"));
        return getProcessStatus(employee.getId());
    }
}
