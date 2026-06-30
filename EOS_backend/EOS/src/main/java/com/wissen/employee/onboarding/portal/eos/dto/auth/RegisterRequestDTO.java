package com.wissen.employee.onboarding.portal.eos.dto.auth;

import com.wissen.employee.onboarding.portal.eos.enums.RoleType;
import lombok.Data;

@Data
public class RegisterRequestDTO {

    private String fullName;

    private String email;

    private String password;

    private RoleType role;
}