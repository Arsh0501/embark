package com.wissen.employee.onboarding.portal.eos.dto.dashboard;

import lombok.*;
import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class RecentApprovalDTO {
    private String employeeName;
    private String taskName;
    private String status;
    private LocalDateTime timestamp;
}
