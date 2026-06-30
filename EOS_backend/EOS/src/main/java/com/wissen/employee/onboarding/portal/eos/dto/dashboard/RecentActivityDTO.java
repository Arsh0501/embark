package com.wissen.employee.onboarding.portal.eos.dto.dashboard;

import lombok.*;
import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class RecentActivityDTO {
    private String title;
    private String message;
    private String type;
    private LocalDateTime timestamp;
}
