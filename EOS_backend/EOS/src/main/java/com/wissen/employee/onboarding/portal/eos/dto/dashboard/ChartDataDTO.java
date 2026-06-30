package com.wissen.employee.onboarding.portal.eos.dto.dashboard;

import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ChartDataDTO {
    private String month;
    private long count;
}
