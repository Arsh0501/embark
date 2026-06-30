package com.wissen.employee.onboarding.portal.eos.auth;

import lombok.Data;

@Data

public class LoginRequest {

    private String email;

    private String password;
}