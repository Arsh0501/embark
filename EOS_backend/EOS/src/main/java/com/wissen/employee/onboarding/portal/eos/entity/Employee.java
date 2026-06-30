package com.wissen.employee.onboarding.portal.eos.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDate;

@Entity
@Table(name = "employees")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Employee {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String employeeId;

    private String firstName;

    private String lastName;

    @Column(unique = true)
    private String email;

    private String phoneNumber;

    private String designation;

    private String address;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "department_id")
    private Department department;

    @Enumerated(EnumType.STRING)
    private EmployeeStatus status;

    private LocalDate dateOfJoining;

    @Enumerated(EnumType.STRING)
    private EmploymentType employmentType;

    private String emergencyContactName;

    private String emergencyContactPhone;

    private String bankAccountNumber;

    private String ifscCode;

    private Long reportingManagerId;

    @OneToOne
    @JoinColumn(name = "user_id")
    private User user;
}
