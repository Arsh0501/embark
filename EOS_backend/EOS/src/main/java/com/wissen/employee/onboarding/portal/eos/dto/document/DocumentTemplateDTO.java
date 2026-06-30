package com.wissen.employee.onboarding.portal.eos.dto.document;

import lombok.Builder;
import lombok.Data;
import java.time.LocalDateTime;

@Data @Builder
public class DocumentTemplateDTO {
    private Long id;
    private String name;
    private String description;
    private Long categoryId;
    private String categoryName;
    private String content;
    private String createdBy;
    private LocalDateTime createdAt;
}
