package com.wissen.employee.onboarding.portal.eos.controller;

import com.wissen.employee.onboarding.portal.eos.dto.employee.OffboardingRequestDTO;
import com.wissen.employee.onboarding.portal.eos.service.OffboardingService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/offboarding")
@RequiredArgsConstructor
public class OffboardingController {

    private final OffboardingService offboardingService;

    @PostMapping("/initiate/{employeeId}")
    @PreAuthorize("hasRole('ADMIN') or hasRole('HR')")
    public ResponseEntity<OffboardingRequestDTO> initiateOffboarding(
            @PathVariable Long employeeId,
            @RequestBody Map<String, String> body,
            Authentication authentication) {
        return ResponseEntity.ok(offboardingService.initiateOffboarding(
                employeeId, body.get("reason"), authentication.getName()));
    }

    @PutMapping("/{requestId}/clearance/{section}")
    @PreAuthorize("hasRole('ADMIN') or hasRole('HR')")
    public ResponseEntity<OffboardingRequestDTO> completeClearance(
            @PathVariable Long requestId,
            @PathVariable String section,
            Authentication authentication) {
        return ResponseEntity.ok(offboardingService.completeClearance(
                requestId, section, authentication.getName()));
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN') or hasRole('HR')")
    public ResponseEntity<List<OffboardingRequestDTO>> getAllRequests() {
        return ResponseEntity.ok(offboardingService.getAllRequests());
    }
}
