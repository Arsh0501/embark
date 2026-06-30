package com.wissen.employee.onboarding.portal.eos.dto.employee;

import lombok.*;
import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class OffboardingRequestDTO {
    private Long id;
    private Long employeeId;
    private String employeeName;
    private String department;
    private String reason;
    private String status;
    private Boolean itCleared;
    private Boolean financeCleared;
    private Boolean hrCleared;
    private LocalDateTime initiatedAt;
    private LocalDateTime completedAt;
}
