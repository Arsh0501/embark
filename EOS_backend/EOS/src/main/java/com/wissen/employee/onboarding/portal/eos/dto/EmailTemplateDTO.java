package com.wissen.employee.onboarding.portal.eos.dto;

import lombok.Builder;
import lombok.Data;
import java.time.LocalDateTime;

@Data @Builder
public class EmailTemplateDTO {
    private Long id;
    private String name;
    private String subject;
    private String body;
    private String variables;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
