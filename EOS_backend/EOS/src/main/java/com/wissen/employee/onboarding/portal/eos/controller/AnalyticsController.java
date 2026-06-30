package com.wissen.employee.onboarding.portal.eos.controller;

import com.wissen.employee.onboarding.portal.eos.entity.AuditLog;
import com.wissen.employee.onboarding.portal.eos.entity.Document;
import com.wissen.employee.onboarding.portal.eos.entity.Employee;
import com.wissen.employee.onboarding.portal.eos.entity.EmployeeStatus;
import com.wissen.employee.onboarding.portal.eos.repository.AuditRepository;
import com.wissen.employee.onboarding.portal.eos.repository.DocumentRepository;
import com.wissen.employee.onboarding.portal.eos.repository.EmployeeRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/analytics")
@RequiredArgsConstructor
public class AnalyticsController {

    private final EmployeeRepository employeeRepository;
    private final DocumentRepository documentRepository;
    private final AuditRepository auditRepository;

    @GetMapping("/employees-by-department")
    @PreAuthorize("hasRole('ADMIN') or hasRole('HR')")
    public ResponseEntity<List<Map<String, Object>>> getEmployeesByDepartment() {
        List<Employee> all = employeeRepository.findAll();
        Map<String, Long> grouped = all.stream()
                .filter(e -> e.getDepartment() != null)
                .collect(Collectors.groupingBy(
                        e -> e.getDepartment().getName(),
                        Collectors.counting()
                ));
        List<Map<String, Object>> result = grouped.entrySet().stream()
                .map(e -> {
                    Map<String, Object> m = new HashMap<>();
                    m.put("name", e.getKey());
                    m.put("value", e.getValue());
                    return m;
                }).toList();
        return ResponseEntity.ok(result);
    }

    @GetMapping("/employees-by-status")
    @PreAuthorize("hasRole('ADMIN') or hasRole('HR')")
    public ResponseEntity<List<Map<String, Object>>> getEmployeesByStatus() {
        List<Employee> all = employeeRepository.findAll();
        Map<EmployeeStatus, Long> grouped = all.stream()
                .collect(Collectors.groupingBy(Employee::getStatus, Collectors.counting()));
        List<Map<String, Object>> result = grouped.entrySet().stream()
                .map(e -> {
                    Map<String, Object> m = new HashMap<>();
                    m.put("name", e.getKey() != null ? e.getKey().name() : "UNKNOWN");
                    m.put("value", e.getValue());
                    return m;
                }).toList();
        return ResponseEntity.ok(result);
    }

    @GetMapping("/documents-by-status")
    @PreAuthorize("hasRole('ADMIN') or hasRole('HR')")
    public ResponseEntity<List<Map<String, Object>>> getDocumentsByStatus() {
        List<Document> all = documentRepository.findAll();
        Map<String, Long> grouped = all.stream()
                .collect(Collectors.groupingBy(
                        d -> d.getVerificationStatus() != null ? d.getVerificationStatus() : "UNKNOWN",
                        Collectors.counting()
                ));
        List<Map<String, Object>> result = grouped.entrySet().stream()
                .map(e -> {
                    Map<String, Object> m = new HashMap<>();
                    m.put("name", e.getKey());
                    m.put("value", e.getValue());
                    return m;
                }).toList();
        return ResponseEntity.ok(result);
    }

    @GetMapping("/monthly-onboarding")
    @PreAuthorize("hasRole('ADMIN') or hasRole('HR')")
    public ResponseEntity<List<Map<String, Object>>> getMonthlyOnboarding() {
        List<Employee> all = employeeRepository.findAll();
        Map<String, Long> grouped = all.stream()
                .filter(e -> e.getDateOfJoining() != null)
                .collect(Collectors.groupingBy(
                        e -> e.getDateOfJoining().getYear() + "-" + String.format("%02d", e.getDateOfJoining().getMonthValue()),
                        Collectors.counting()
                ));
        List<Map<String, Object>> result = new ArrayList<>();
        grouped.entrySet().stream()
                .sorted(Map.Entry.comparingByKey())
                .forEach(e -> {
                    Map<String, Object> m = new HashMap<>();
                    m.put("month", e.getKey());
                    m.put("count", e.getValue());
                    result.add(m);
                });
        return ResponseEntity.ok(result);
    }

    @GetMapping("/activity-timeline")
    @PreAuthorize("hasRole('ADMIN') or hasRole('HR')")
    public ResponseEntity<List<Map<String, Object>>> getActivityTimeline() {
        List<AuditLog> logs = auditRepository.findByOrderByTimestampDesc();
        Map<String, Long> grouped = logs.stream()
                .limit(2000)
                .collect(Collectors.groupingBy(
                        log -> log.getTimestamp().toLocalDate().toString(),
                        Collectors.counting()
                ));
        List<Map<String, Object>> result = new ArrayList<>();
        grouped.entrySet().stream()
                .sorted(Map.Entry.comparingByKey())
                .forEach(e -> {
                    Map<String, Object> m = new HashMap<>();
                    m.put("date", e.getKey());
                    m.put("count", e.getValue());
                    result.add(m);
                });
        return ResponseEntity.ok(result);
    }

    @GetMapping("/export")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Map<String, Object>> exportFullReport() {
        Map<String, Object> report = new LinkedHashMap<>();

        long totalEmployees = employeeRepository.count();
        long activeEmployees = employeeRepository.findAll().stream()
                .filter(e -> e.getStatus() == EmployeeStatus.ACTIVE).count();
        long onboardingEmployees = employeeRepository.findAll().stream()
                .filter(e -> e.getStatus() == EmployeeStatus.ONBOARDING).count();

        report.put("totalEmployees", totalEmployees);
        report.put("activeEmployees", activeEmployees);
        report.put("onboardingEmployees", onboardingEmployees);
        report.put("totalDocuments", documentRepository.count());
        report.put("totalAuditLogs", auditRepository.count());

        return ResponseEntity.ok(report);
    }
}
