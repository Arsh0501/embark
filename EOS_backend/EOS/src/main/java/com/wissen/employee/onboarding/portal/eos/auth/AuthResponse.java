package com.wissen.employee.onboarding.portal.eos.auth;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;

@Data
@Builder
@AllArgsConstructor

public class AuthResponse {

    private String token;

    private String email;

    private String role;

    private Boolean firstLogin;
}