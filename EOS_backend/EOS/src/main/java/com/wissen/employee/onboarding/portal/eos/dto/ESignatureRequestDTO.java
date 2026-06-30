package com.wissen.employee.onboarding.portal.eos.dto;

import lombok.Builder;
import lombok.Data;
import java.time.LocalDateTime;

@Data @Builder
public class ESignatureRequestDTO {
    private Long id;
    private Long employeeId;
    private String employeeName;
    private String employeeEmail;
    private String documentName;
    private String envelopeId;
    private String status;
    private String signedUrl;
    private LocalDateTime sentAt;
    private LocalDateTime signedAt;
}
