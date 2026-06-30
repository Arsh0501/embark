package com.wissen.employee.onboarding.portal.eos.dto.auth;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;

@Data
@Builder
@AllArgsConstructor

public class AuthResponseDTO {

    private String token;

    private String email;

    private String role;
}