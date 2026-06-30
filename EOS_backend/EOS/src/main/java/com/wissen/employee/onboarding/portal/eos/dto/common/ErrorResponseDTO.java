package com.wissen.employee.onboarding.portal.eos.dto.common;

import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@Builder

public class ErrorResponseDTO {

    private LocalDateTime timestamp;

    private int status;

    private String error;

    private String message;

    private String path;
}