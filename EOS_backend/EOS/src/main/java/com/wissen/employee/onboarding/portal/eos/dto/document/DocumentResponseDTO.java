package com.wissen.employee.onboarding.portal.eos.dto.document;

import lombok.Builder;
import lombok.Data;

import java.time.LocalDate;

@Data
@Builder
public class DocumentResponseDTO {
    private Long id;
    private String documentName;
    private String fileName;
    private String fileType;
    private String verificationStatus;
    private Long employeeId;
    private String employeeName;
    private LocalDate expiryDate;
    private Long categoryId;
    private String categoryName;
}
