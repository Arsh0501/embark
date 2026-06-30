package com.wissen.employee.onboarding.portal.eos.dto.common;

import lombok.Builder;
import lombok.Data;

@Data
@Builder

public class ApiResponseDTO<T> {

    private boolean success;

    private String message;

    private T data;
}