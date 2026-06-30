package com.wissen.employee.onboarding.portal.eos.dto.workflow;

import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ApprovalStatsDTO {
    private long pendingCount;
    private long approvedTodayCount;
    private long rejectedCount;
}
