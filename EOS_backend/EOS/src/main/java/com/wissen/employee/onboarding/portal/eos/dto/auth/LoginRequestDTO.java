package com.wissen.employee.onboarding.portal.eos.dto.auth;

import lombok.Data;

@Data
public class LoginRequestDTO {

    private String email;

    private String password;
}