package com.wissen.employee.onboarding.portal.eos.dto.workflow;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class WorkflowStatusDTO {
    private Long processId;
    private Long employeeId;
    private String employeeName;
    private String department;
    private String status;
    private LocalDateTime startedAt;
    private LocalDateTime completedAt;
    private List<TaskInfoDTO> tasks;
}
