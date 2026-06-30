package com.wissen.employee.onboarding.portal.eos.dto.document;

import lombok.Builder;
import lombok.Data;

@Data @Builder
public class DocumentCategoryDTO {
    private Long id;
    private String name;
    private String description;
}
