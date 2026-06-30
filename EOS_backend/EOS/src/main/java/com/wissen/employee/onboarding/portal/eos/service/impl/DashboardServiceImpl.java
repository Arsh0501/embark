package com.wissen.employee.onboarding.portal.eos.service.impl;

import com.wissen.employee.onboarding.portal.eos.dto.dashboard.ChartDataDTO;
import com.wissen.employee.onboarding.portal.eos.dto.dashboard.DashboardStatsDTO;
import com.wissen.employee.onboarding.portal.eos.dto.dashboard.OnboardingProgressDTO;
import com.wissen.employee.onboarding.portal.eos.dto.dashboard.RecentActivityDTO;
import com.wissen.employee.onboarding.portal.eos.dto.dashboard.RecentApprovalDTO;
import com.wissen.employee.onboarding.portal.eos.entity.Approval;
import com.wissen.employee.onboarding.portal.eos.entity.Employee;
import com.wissen.employee.onboarding.portal.eos.entity.Notification;
import com.wissen.employee.onboarding.portal.eos.entity.WorkflowTask;
import com.wissen.employee.onboarding.portal.eos.repository.ApprovalRepository;
import com.wissen.employee.onboarding.portal.eos.repository.EmployeeRepository;
import com.wissen.employee.onboarding.portal.eos.repository.NotificationRepository;
import com.wissen.employee.onboarding.portal.eos.repository.OnboardingProcessRepository;
import com.wissen.employee.onboarding.portal.eos.repository.WorkflowTaskRepository;
import com.wissen.employee.onboarding.portal.eos.service.DashboardService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.time.YearMonth;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class DashboardServiceImpl implements DashboardService {

    private final EmployeeRepository employeeRepository;
    private final WorkflowTaskRepository workflowTaskRepository;
    private final OnboardingProcessRepository onboardingProcessRepository;
    private final NotificationRepository notificationRepository;
    private final ApprovalRepository approvalRepository;

    @Override
    public DashboardStatsDTO getStats() {
        long totalEmployees = employeeRepository.count();
        long pendingApprovals = workflowTaskRepository.countByStatus("PENDING");
        long activeWorkflows = onboardingProcessRepository.countByStatus("IN_PROGRESS");
        return DashboardStatsDTO.builder()
                .totalEmployees(totalEmployees)
                .pendingApprovals(pendingApprovals)
                .activeWorkflows(activeWorkflows)
                .build();
    }

    @Override
    public List<ChartDataDTO> getAnalytics(int months) {
        List<ChartDataDTO> result = new ArrayList<>();
        LocalDateTime now = LocalDateTime.now();
        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("MMM", Locale.ENGLISH);
        for (int i = months - 1; i >= 0; i--) {
            YearMonth ym = YearMonth.from(now.minusMonths(i));
            LocalDateTime start = ym.atDay(1).atStartOfDay();
            LocalDateTime end = ym.atEndOfMonth().atTime(23, 59, 59);
            long count = onboardingProcessRepository.findByStartedAtBetween(start, end).size();
            result.add(ChartDataDTO.builder()
                    .month(ym.format(formatter))
                    .count(count)
                    .build());
        }
        return result;
    }

    @Override
    public List<RecentActivityDTO> getRecentActivities(int limit) {
        List<Notification> notifications = notificationRepository.findAllOrderByCreatedAtDesc();
        return notifications.stream()
                .limit(limit)
                .map(n -> RecentActivityDTO.builder()
                        .title(n.getTitle())
                        .message(n.getMessage())
                        .type(n.getType())
                        .timestamp(n.getCreatedAt())
                        .build())
                .collect(Collectors.toList());
    }

    @Override
    public List<RecentApprovalDTO> getRecentApprovals(int limit) {
        Map<Long, String> employeeNames = employeeRepository.findAll().stream()
                .collect(Collectors.toMap(Employee::getId, e -> e.getFirstName() + " " + e.getLastName()));

        List<Approval> approvals = approvalRepository.findAll();
        approvals.sort(Comparator.comparing(Approval::getCreatedAt).reversed());

        return approvals.stream()
                .limit(limit)
                .map(a -> RecentApprovalDTO.builder()
                        .employeeName(employeeNames.getOrDefault(a.getEmployeeId(), "Unknown"))
                        .taskName(a.getTaskId())
                        .status(a.getStatus())
                        .timestamp(a.getCreatedAt())
                        .build())
                .collect(Collectors.toList());
    }

    @Override
    public List<OnboardingProgressDTO> getOnboardingProgress() {
        List<Employee> employees = employeeRepository.findAll();
        List<OnboardingProgressDTO> result = new ArrayList<>();

        for (Employee emp : employees) {
            String name = emp.getFirstName() + " " + emp.getLastName();
            List<WorkflowTask> tasks = workflowTaskRepository.findByEmployeeIdOrderByCreatedAtAsc(emp.getId());
            long totalTasks = tasks.size();
            long completedTasks = tasks.stream().filter(t -> "COMPLETED".equals(t.getStatus())).count();
            int progress = totalTasks > 0 ? (int) ((completedTasks * 100) / totalTasks) : 0;
            result.add(OnboardingProgressDTO.builder()
                    .employeeName(name)
                    .completedTasks(completedTasks)
                    .totalTasks(totalTasks)
                    .progress(progress)
                    .build());
        }

        result.sort(Comparator.comparing(OnboardingProgressDTO::getProgress).reversed());
        return result;
    }
}
