package com.wissen.employee.onboarding.portal.eos.dto.workflow;

import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TaskCompleteDTO {
    @NotBlank(message = "Task ID is required")
    private String taskId;

    @NotBlank(message = "Decision is required")
    private String decision;

    private String comment;
}
