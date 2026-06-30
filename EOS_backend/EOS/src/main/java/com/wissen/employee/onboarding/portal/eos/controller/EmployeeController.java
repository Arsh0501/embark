package com.wissen.employee.onboarding.portal.eos.controller;

import com.wissen.employee.onboarding.portal.eos.dto.employee.EmployeeProfileUpdateDTO;
import com.wissen.employee.onboarding.portal.eos.dto.employee.EmployeeRequestDTO;
import com.wissen.employee.onboarding.portal.eos.dto.employee.EmployeeResponseDTO;
import com.wissen.employee.onboarding.portal.eos.dto.employee.EmployeeStatusChangeDTO;
import com.wissen.employee.onboarding.portal.eos.dto.employee.OrgChartNodeDTO;
import jakarta.validation.Valid;
import com.wissen.employee.onboarding.portal.eos.service.EmployeeService;
import org.springframework.data.domain.Page;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;

import org.springframework.http.ResponseEntity;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController

@RequestMapping("/api/employees")

@RequiredArgsConstructor

public class EmployeeController {

    private final EmployeeService
            employeeService;

    /*
     * CREATE EMPLOYEE
     * ONLY ADMIN
     */

    @PostMapping

    @PreAuthorize("hasRole('ADMIN')")

    public ResponseEntity<EmployeeResponseDTO>
    createEmployee(

            @Valid
            @RequestBody
            EmployeeRequestDTO request

    ) {

        return ResponseEntity.ok(

                employeeService.createEmployee(
                        request
                )
        );
    }

    /*
     * FETCH ALL EMPLOYEES
     * ADMIN + HR
     */

    @GetMapping

    @PreAuthorize(

            "hasRole('ADMIN') or hasRole('HR') or hasRole('MANAGER')"

    )

    public ResponseEntity<List<EmployeeResponseDTO>>
    getAllEmployees() {

        return ResponseEntity.ok(

                employeeService.getAllEmployees()
        );
    }

    /*
     * SEARCH + PAGINATION
     * ADMIN + HR
     */

    @GetMapping("/search")

    @PreAuthorize(
            "hasRole('ADMIN') or hasRole('HR') or hasRole('MANAGER')"
    )

    public ResponseEntity<Page<EmployeeResponseDTO>>
    searchEmployees(

            @RequestParam(
                    defaultValue = ""
            )

            String search,

            @RequestParam(
                    defaultValue = "0"
            )

            int page,

            @RequestParam(
                    defaultValue = "5"
            )

            int size,

            @RequestParam(
                    defaultValue = "firstName"
            )

            String sortBy

    ) {

        return ResponseEntity.ok(

                employeeService.searchEmployees(

                        search,

                        page,

                        size,

                        sortBy
                )
        );
    }
    /*
     * FETCH EMPLOYEE BY ID
     * ADMIN + HR
     */

    @GetMapping("/{id}")

    @PreAuthorize(
            "hasRole('ADMIN') or hasRole('HR') or hasRole('MANAGER')"
    )

    public ResponseEntity<EmployeeResponseDTO>
    getEmployeeById(

            @PathVariable Long id

    ) {

        return ResponseEntity.ok(

                employeeService.getEmployeeById(id)
        );
    }

    /*
     * UPDATE EMPLOYEE
     * ONLY ADMIN
     */

    @PutMapping("/{id}")

    @PreAuthorize("hasRole('ADMIN')")

    public ResponseEntity<EmployeeResponseDTO>
    updateEmployee(

            @PathVariable Long id,
            @Valid
            @RequestBody
            EmployeeRequestDTO request

    ) {

        return ResponseEntity.ok(

                employeeService.updateEmployee(
                        id,
                        request
                )
        );
    }

    /*
     * DELETE EMPLOYEE
     * ONLY ADMIN
     */

    @DeleteMapping("/{id}")

    @PreAuthorize("hasRole('ADMIN')")

    public ResponseEntity<String>
    deleteEmployee(

            @PathVariable Long id

    ) {

        employeeService.deleteEmployee(id);

        return ResponseEntity.ok(
                "Employee deleted successfully"
        );
    }
    @PutMapping("/profile")

    @PreAuthorize(
            "hasRole('EMPLOYEE')"
    )

    public ResponseEntity<EmployeeResponseDTO>
    completeProfile(

            Authentication authentication,

            @RequestBody
            EmployeeProfileUpdateDTO request

    ) {

        return ResponseEntity.ok(

                employeeService
                        .completeProfile(

                                authentication
                                        .getName(),

                                request
                        )
        );
    }
    @PutMapping("/{id}/status")
    @PreAuthorize("hasRole('ADMIN') or hasRole('HR')")
    public ResponseEntity<EmployeeResponseDTO> changeStatus(
            @PathVariable Long id,
            @Valid @RequestBody EmployeeStatusChangeDTO request
    ) {
        return ResponseEntity.ok(employeeService.changeStatus(id, request.getStatus(), request.getReason()));
    }

    @GetMapping("/org-chart")
    @PreAuthorize("hasRole('ADMIN') or hasRole('HR') or hasRole('MANAGER')")
    public ResponseEntity<List<OrgChartNodeDTO>> getOrgChart() {
        return ResponseEntity.ok(employeeService.getOrgChart());
    }

    @GetMapping("/profile")

    @PreAuthorize(
            "hasRole('EMPLOYEE')"
    )

    public ResponseEntity<EmployeeResponseDTO>
    getProfile(

            Authentication authentication

    ) {

        return ResponseEntity.ok(

                employeeService.getProfile(

                        authentication
                                .getName()
                )
        );
    }

}