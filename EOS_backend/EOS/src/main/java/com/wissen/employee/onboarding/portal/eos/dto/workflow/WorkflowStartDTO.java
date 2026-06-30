package com.wissen.employee.onboarding.portal.eos.dto.workflow;

import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class WorkflowStartDTO {
    @NotNull(message = "Employee ID is required")
    private Long employeeId;
}
