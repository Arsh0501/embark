package com.wissen.employee.onboarding.portal.eos.dto.employee;

import lombok.Builder;
import lombok.Data;

import java.time.LocalDate;

@Data
@Builder
public class EmployeeResponseDTO {

    private Long id;
    private String employeeId;
    private String firstName;
    private String lastName;
    private String email;
    private String phoneNumber;
    private String designation;
    private String address;
    private String department;
    private String status;
    private Boolean firstLogin;

    private LocalDate dateOfJoining;
    private String employmentType;
    private String emergencyContactName;
    private String emergencyContactPhone;
    private String bankAccountNumber;
    private String ifscCode;
    private Long reportingManagerId;
    private String reportingManagerName;
}
