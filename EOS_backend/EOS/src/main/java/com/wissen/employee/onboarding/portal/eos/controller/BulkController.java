package com.wissen.employee.onboarding.portal.eos.controller;

import com.wissen.employee.onboarding.portal.eos.service.EmployeeService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;

@RestController
@RequestMapping("/api/bulk")
@RequiredArgsConstructor
public class BulkController {

    private final EmployeeService employeeService;

    @PostMapping("/import")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<String> importEmployees(
            @RequestParam("file") MultipartFile file,
            Authentication authentication) {
        try {
            BufferedReader reader = new BufferedReader(
                    new InputStreamReader(file.getInputStream(), StandardCharsets.UTF_8));
            String headerLine = reader.readLine();
            if (headerLine == null) {
                return ResponseEntity.badRequest().body("Empty CSV file");
            }
            String[] headers = headerLine.split(",");
            String line;
            int imported = 0;
            int errors = 0;
            StringBuilder errorLog = new StringBuilder();
            while ((line = reader.readLine()) != null) {
                if (line.trim().isEmpty()) continue;
                try {
                    String[] fields = line.split(",");
                    String firstName = fields.length > 0 ? fields[0].trim() : "";
                    String lastName = fields.length > 1 ? fields[1].trim() : "";
                    String email = fields.length > 2 ? fields[2].trim() : "";
                    String departmentName = fields.length > 3 ? fields[3].trim() : "";
                    String employmentType = fields.length > 4 ? fields[4].trim() : "FULL_TIME";

                    employeeService.bulkCreateEmployee(firstName, lastName, email, departmentName, employmentType);
                    imported++;
                } catch (Exception e) {
                    errors++;
                    errorLog.append("Row ").append(imported + errors + 1).append(": ").append(e.getMessage()).append("\n");
                }
            }
            String msg = "Imported " + imported + " employees" +
                    (errors > 0 ? " with " + errors + " errors.\n" + errorLog : " successfully.");
            return ResponseEntity.ok(msg);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Failed to process file: " + e.getMessage());
        }
    }

    @GetMapping("/export")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<byte[]> exportEmployees() {
        StringBuilder csv = new StringBuilder();
        csv.append("First Name,Last Name,Email,Department,Designation,Status,Employment Type\n");
        employeeService.getAllEmployees().forEach(emp -> {
            csv.append(emp.getFirstName()).append(",")
                    .append(emp.getLastName()).append(",")
                    .append(emp.getEmail()).append(",")
                    .append(emp.getDepartment()).append(",")
                    .append(emp.getDesignation() != null ? emp.getDesignation() : "").append(",")
                    .append(emp.getStatus()).append(",")
                    .append(emp.getEmploymentType() != null ? emp.getEmploymentType() : "").append("\n");
        });
        byte[] bytes = csv.toString().getBytes(StandardCharsets.UTF_8);
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_OCTET_STREAM);
        headers.setContentDispositionFormData("attachment", "employees.csv");
        return ResponseEntity.ok().headers(headers).body(bytes);
    }
}
