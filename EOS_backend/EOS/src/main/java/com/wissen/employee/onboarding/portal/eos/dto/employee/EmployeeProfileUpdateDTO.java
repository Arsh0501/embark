package com.wissen.employee.onboarding.portal.eos.dto.employee;

import lombok.Data;

@Data
public class EmployeeProfileUpdateDTO {

    private String phoneNumber;
    private String address;
    private String designation;
    private String emergencyContactName;
    private String emergencyContactPhone;
    private String bankAccountNumber;
    private String ifscCode;
}
