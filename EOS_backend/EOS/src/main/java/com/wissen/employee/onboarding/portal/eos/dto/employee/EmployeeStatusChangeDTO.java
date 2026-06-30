package com.wissen.employee.onboarding.portal.eos.dto.employee;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class EmployeeStatusChangeDTO {
    @NotBlank
    private String status;
    private String reason;
}
