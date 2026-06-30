package com.wissen.employee.onboarding.portal.eos.service.impl;

import com.wissen.employee.onboarding.portal.eos.audit.AuditService;
import com.wissen.employee.onboarding.portal.eos.dto.employee.EmployeeRequestDTO;
import com.wissen.employee.onboarding.portal.eos.dto.employee.EmployeeResponseDTO;
import com.wissen.employee.onboarding.portal.eos.dto.employee.OrgChartNodeDTO;
import com.wissen.employee.onboarding.portal.eos.entity.Role;
import com.wissen.employee.onboarding.portal.eos.entity.User;
import lombok.extern.slf4j.Slf4j;
import com.wissen.employee.onboarding.portal.eos.enums.RoleType;
import com.wissen.employee.onboarding.portal.eos.repository.RoleRepository;
import com.wissen.employee.onboarding.portal.eos.repository.UserRepository;
import com.wissen.employee.onboarding.portal.eos.service.EmailService;
import org.springframework.security.crypto.password.PasswordEncoder;
import java.util.UUID;
import com.wissen.employee.onboarding.portal.eos.dto.employee.EmployeeProfileUpdateDTO;
import com.wissen.employee.onboarding.portal.eos.entity.Department;
import com.wissen.employee.onboarding.portal.eos.entity.Employee;
import com.wissen.employee.onboarding.portal.eos.entity.EmployeeStatus;
import com.wissen.employee.onboarding.portal.eos.entity.EmploymentType;
import com.wissen.employee.onboarding.portal.eos.repository.DepartmentRepository;
import com.wissen.employee.onboarding.portal.eos.repository.EmployeeRepository;
import com.wissen.employee.onboarding.portal.eos.service.EmployeeService;
import com.wissen.employee.onboarding.portal.eos.service.NotificationService;
import com.wissen.employee.onboarding.portal.eos.service.WorkflowService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@Slf4j
@RequiredArgsConstructor

public class EmployeeServiceImpl
        implements EmployeeService {

    private final EmployeeRepository
            employeeRepository;

    private final DepartmentRepository
            departmentRepository;

    private final WorkflowService
            workflowService;
    private final UserRepository
            userRepository;

    private final RoleRepository
            roleRepository;

    private final PasswordEncoder
            passwordEncoder;
    private final EmailService
            emailService;

    private final NotificationService
            notificationService;

    private final AuditService
            auditService;

    @Override
    public EmployeeResponseDTO createEmployee(
            EmployeeRequestDTO request
    ) {

        if (employeeRepository.existsByEmail(
                request.getEmail()
        )) {

            throw new RuntimeException(
                    "Employee email already exists"
            );
        }

        Department department =

                departmentRepository
                        .findById(
                                request.getDepartmentId()
                        )

                        .orElseThrow(() ->

                                new RuntimeException(
                                        "Department not found"
                                )
                        );

        Role employeeRole =

                roleRepository
                        .findByName(
                                RoleType.EMPLOYEE
                        )

                        .orElseThrow(() ->

                                new RuntimeException(
                                        "EMPLOYEE role not found"
                                )
                        );
        String username =
                request.getFirstName().toLowerCase()
                        + "."
                        + request.getLastName().toLowerCase();

        String temporaryPassword =

                "EOS@" +

                        UUID.randomUUID()
                                .toString()
                                .substring(0, 6);
        System.out.println(
                "Generated Password : "
                        + temporaryPassword

        );
        log.info(
                "Generated temporary password for {} : {}",
                request.getEmail(),
                temporaryPassword
        );
        User user = User.builder()

                .fullName(
                        request.getFirstName()
                                + " "
                                + request.getLastName()
                )

                .username(
                        username
                )

                .email(
                        request.getEmail()
                )

                .password(
                        passwordEncoder.encode(
                                temporaryPassword
                        )
                )

                .role(
                        employeeRole
                )

                .build();

        user = userRepository.save(user);

        Employee employee = Employee.builder()

                .firstName(
                        request.getFirstName()
                )

                .lastName(
                        request.getLastName()
                )

                .email(
                        request.getEmail()
                )

                .department(
                        department
                )

                .status(
                        EmployeeStatus.ONBOARDING
                )

                .user(
                        user
                )

                .build();

        if (request.getDateOfJoining() != null) {
            employee.setDateOfJoining(request.getDateOfJoining());
        }
        if (request.getEmploymentType() != null) {
            employee.setEmploymentType(EmploymentType.valueOf(request.getEmploymentType()));
        }
        if (request.getReportingManagerId() != null) {
            employee.setReportingManagerId(request.getReportingManagerId());
        }

        Employee savedEmployee =
                employeeRepository.save(employee);
        log.info("About to send email via Mailtrap");
        try {

            emailService.sendEmployeeCredentials(
                    request.getEmail(),
                    temporaryPassword
            );

            log.info(
                    "Email sent successfully to {}",
                    request.getEmail()
            );

        } catch (Exception ex) {

            log.error(
                    "Email sending failed. Error = {}",
                    ex.getMessage(),
                    ex
            );
        }

        try {
            workflowService.startProcess(savedEmployee.getId());
            log.info("Workflow process started for employee {}", savedEmployee.getId());
        } catch (Exception ex) {
            log.error("Workflow process failed", ex);
        }

        auditService.log("CREATE", "EMPLOYEE", savedEmployee.getId(), request.getEmail(),
                "Created employee: " + savedEmployee.getFirstName() + " " + savedEmployee.getLastName());

        return mapToResponse(
                savedEmployee
        );
    }
    @Override
    public EmployeeResponseDTO completeProfile(

            String email,

            EmployeeProfileUpdateDTO request

    ) {

        User user =

                userRepository
                        .findByEmail(email)

                        .orElseThrow(() ->

                                new RuntimeException(
                                        "User not found"
                                )
                        );

        Employee employee =

                employeeRepository
                        .findByUserId(
                                user.getId()
                        )

                        .orElseThrow(() ->

                                new RuntimeException(
                                        "Employee not found"
                                )
                        );

        employee.setPhoneNumber(
                request.getPhoneNumber()
        );

        employee.setAddress(
                request.getAddress()
        );

        employee.setDesignation(
                request.getDesignation()
        );

        if (request.getEmergencyContactName() != null) {
            employee.setEmergencyContactName(request.getEmergencyContactName());
        }
        if (request.getEmergencyContactPhone() != null) {
            employee.setEmergencyContactPhone(request.getEmergencyContactPhone());
        }
        if (request.getBankAccountNumber() != null) {
            employee.setBankAccountNumber(request.getBankAccountNumber());
        }
        if (request.getIfscCode() != null) {
            employee.setIfscCode(request.getIfscCode());
        }

        employee.setStatus(
                EmployeeStatus.ACTIVE
        );

        user.setFirstLogin(
                false
        );

        userRepository.save(user);

        Employee updatedEmployee =
                employeeRepository.save(
                        employee
                );

        // Employee action -> notify admins/HR that the profile is complete.
        notificationService.notifyAdminsAndHR(
                "Profile Completed",
                updatedEmployee.getFirstName() + " " + updatedEmployee.getLastName()
                        + " has completed their profile",
                "SUCCESS"
        );

        return mapToResponse(
                updatedEmployee
        );
    }

    @Override
    public List<EmployeeResponseDTO>
    getAllEmployees() {

        return employeeRepository

                .findAll()

                .stream()

                .map(this::mapToResponse)

                .toList();
    }
    @Override
    public Page<EmployeeResponseDTO>
    searchEmployees(

            String search,

            int page,

            int size,

            String sortBy

    ) {

        Pageable pageable =

                PageRequest.of(

                        page,

                        size,

                        Sort.by(sortBy)
                );

        Page<Employee> employeePage =

                employeeRepository
                        .findByFirstNameContainingIgnoreCaseOrEmailContainingIgnoreCase(

                                search,

                                search,

                                pageable
                        );

        return employeePage.map(
                this::mapToResponse
        );
    }

    @Override
    public EmployeeResponseDTO
    getEmployeeById(
            Long id
    ) {

        Employee employee =

                employeeRepository
                        .findById(id)

                        .orElseThrow(() ->

                                new RuntimeException(
                                        "Employee not found"
                                )
                        );

        return mapToResponse(employee);
    }

    @Override
    public EmployeeResponseDTO
    updateEmployee(

            Long id,

            EmployeeRequestDTO request

    ) {

        Employee employee =

                employeeRepository
                        .findById(id)

                        .orElseThrow(() ->

                                new RuntimeException(
                                        "Employee not found"
                                )
                        );

        Department department =

                departmentRepository
                        .findById(
                                request.getDepartmentId()
                        )

                        .orElseThrow(() ->

                                new RuntimeException(
                                        "Department not found"
                                )
                        );

        employee.setFirstName(
                request.getFirstName()
        );

        employee.setLastName(
                request.getLastName()
        );

        employee.setEmail(
                request.getEmail()
        );

        employee.setDepartment(
                department
        );
        Employee updatedEmployee =
                employeeRepository.save(employee);

        auditService.log("UPDATE", "EMPLOYEE", id, currentUser(),
                "Updated employee: " + updatedEmployee.getFirstName() + " " + updatedEmployee.getLastName());

        return mapToResponse(
                updatedEmployee
        );
    }

    @Override
    public EmployeeResponseDTO changeStatus(Long id, String status, String reason) {
        Employee employee = employeeRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Employee not found"));
        EmployeeStatus newStatus = EmployeeStatus.valueOf(status);
        EmployeeStatus oldStatus = employee.getStatus();
        employee.setStatus(newStatus);
        Employee updated = employeeRepository.save(employee);
        auditService.log("STATUS_CHANGE", "EMPLOYEE", id, currentUser(),
                "Status changed from " + oldStatus + " to " + newStatus + (reason != null ? ". Reason: " + reason : ""));
        return mapToResponse(updated);
    }

    @Override
    public EmployeeResponseDTO bulkCreateEmployee(String firstName, String lastName, String email, String departmentName, String employmentType) {
        Department dept = departmentRepository.findByName(departmentName)
                .orElseGet(() -> departmentRepository.save(
                        Department.builder().name(departmentName).build()));

        Employee emp = Employee.builder()
                .firstName(firstName)
                .lastName(lastName)
                .email(email)
                .department(dept)
                .status(EmployeeStatus.ONBOARDING)
                .employmentType(EmploymentType.valueOf(employmentType.toUpperCase()))
                .build();
        emp = employeeRepository.save(emp);
        return mapToResponse(emp);
    }

    @Override
    public List<OrgChartNodeDTO> getOrgChart() {
        List<Employee> all = employeeRepository.findAll();
        Map<Long, List<Employee>> byManager = all.stream()
                .filter(e -> e.getReportingManagerId() != null)
                .collect(Collectors.groupingBy(Employee::getReportingManagerId));
        List<Employee> topLevel = all.stream()
                .filter(e -> e.getReportingManagerId() == null)
                .collect(Collectors.toList());
        return topLevel.stream()
                .map(e -> buildNode(e, byManager))
                .collect(Collectors.toList());
    }

    private OrgChartNodeDTO buildNode(Employee emp, Map<Long, List<Employee>> byManager) {
        List<OrgChartNodeDTO> children = byManager.getOrDefault(emp.getId(), List.of())
                .stream()
                .map(child -> buildNode(child, byManager))
                .collect(Collectors.toList());
        return OrgChartNodeDTO.builder()
                .id(emp.getId())
                .name(emp.getFirstName() + " " + emp.getLastName())
                .designation(emp.getDesignation())
                .department(emp.getDepartment() != null ? emp.getDepartment().getName() : null)
                .status(emp.getStatus() != null ? emp.getStatus().name() : null)
                .children(children)
                .build();
    }

    private String currentUser() {
        var auth = org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication();
        return auth != null ? auth.getName() : "system";
    }

    @Override
    public void deleteEmployee(
            Long id
    ) {

        Employee employee =

                employeeRepository
                        .findById(id)

                        .orElseThrow(() ->

                                new RuntimeException(
                                        "Employee not found"
                                )
                        );

        String name = employee.getFirstName() + " " + employee.getLastName();
        employeeRepository.delete(employee);
        auditService.log("DELETE", "EMPLOYEE", id, currentUser(),
                "Deleted employee: " + name);
    }

    private EmployeeResponseDTO
    mapToResponse(
            Employee employee
    )
    {
        String managerName = null;
        if (employee.getReportingManagerId() != null) {
            managerName = employeeRepository.findById(employee.getReportingManagerId())
                    .map(m -> m.getFirstName() + " " + m.getLastName())
                    .orElse(null);
        }

        return EmployeeResponseDTO.builder()

                .id(
                        employee.getId()
                )

                .employeeId(
                        employee.getEmployeeId()
                )

                .firstName(
                        employee.getFirstName()
                )

                .lastName(
                        employee.getLastName()
                )

                .email(
                        employee.getEmail()
                )

                .phoneNumber(
                        employee.getPhoneNumber()
                )

                .designation(
                        employee.getDesignation()
                )

                .address(
                        employee.getAddress()
                )

                .department(
                        employee.getDepartment() != null
                                ? employee.getDepartment().getName()
                                : null
                )

                .status(
                        employee.getStatus() != null
                                ? employee.getStatus().name()
                                : null
                )
                .firstLogin(
                        employee.getUser() != null
                                ? employee.getUser().getFirstLogin()
                                : null
                )

                .dateOfJoining(employee.getDateOfJoining())
                .employmentType(employee.getEmploymentType() != null ? employee.getEmploymentType().name() : null)
                .emergencyContactName(employee.getEmergencyContactName())
                .emergencyContactPhone(employee.getEmergencyContactPhone())
                .bankAccountNumber(employee.getBankAccountNumber())
                .ifscCode(employee.getIfscCode())
                .reportingManagerId(employee.getReportingManagerId())
                .reportingManagerName(managerName)

                .build();
    }
    @Override
    public EmployeeResponseDTO getProfile(
            String email
    ) {

        User user =
                userRepository
                        .findByEmail(email)
                        .orElseThrow();

        Employee employee =
                employeeRepository
                        .findByUserId(
                                user.getId()
                        )
                        .orElseThrow();

        return mapToResponse(
                employee
        );
    }
}