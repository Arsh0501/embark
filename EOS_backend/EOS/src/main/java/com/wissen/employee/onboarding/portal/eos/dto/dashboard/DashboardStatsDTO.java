package com.wissen.employee.onboarding.portal.eos.dto.dashboard;

import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DashboardStatsDTO {
    private long totalEmployees;
    private long pendingApprovals;
    private long activeWorkflows;
}
