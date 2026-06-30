package com.wissen.employee.onboarding.portal.eos.dto.workflow;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TaskInfoDTO {
    private String taskId;
    private String taskName;
    private String assignee;
    private String status;
    private LocalDateTime createdAt;
    private LocalDateTime completedAt;
    private LocalDateTime dueDate;
    private String slaStatus;
    private String approvedBy;
    private String comment;
}
