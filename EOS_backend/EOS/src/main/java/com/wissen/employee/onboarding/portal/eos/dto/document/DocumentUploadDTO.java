package com.wissen.employee.onboarding.portal.eos.dto.document;

import lombok.Data;

import java.time.LocalDate;

@Data

public class DocumentUploadDTO {

    private String documentName;

    private Long employeeId;

    private LocalDate expiryDate;

    private Long categoryId;
}