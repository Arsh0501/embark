package com.wissen.employee.onboarding.portal.eos.auth;

import com.wissen.employee.onboarding.portal.eos.enums.RoleType;

import lombok.Data;

@Data

public class RegisterRequest {

    private String fullName;

    private String email;

    private String password;

    private RoleType role;
}