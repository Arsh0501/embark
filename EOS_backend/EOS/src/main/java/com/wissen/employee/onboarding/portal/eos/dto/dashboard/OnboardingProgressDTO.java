package com.wissen.employee.onboarding.portal.eos.dto.dashboard;

import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class OnboardingProgressDTO {
    private String employeeName;
    private long completedTasks;
    private long totalTasks;
    private int progress;
}
