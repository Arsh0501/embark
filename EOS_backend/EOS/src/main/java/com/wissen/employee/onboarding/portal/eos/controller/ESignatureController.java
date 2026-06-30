package com.wissen.employee.onboarding.portal.eos.controller;

import com.wissen.employee.onboarding.portal.eos.dto.ESignatureRequestDTO;
import com.wissen.employee.onboarding.portal.eos.service.ESignatureService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/esignature")
@RequiredArgsConstructor
public class ESignatureController {

    private final ESignatureService esignatureService;

    @PostMapping("/send/{employeeId}")
    @PreAuthorize("hasRole('ADMIN') or hasRole('HR')")
    public ResponseEntity<ESignatureRequestDTO> sendForSigning(
            @PathVariable Long employeeId,
            @RequestBody Map<String, String> body
    ) {
        return ResponseEntity.ok(esignatureService.sendForSigning(
                employeeId, body.get("documentName")));
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN') or hasRole('HR')")
    public ResponseEntity<List<ESignatureRequestDTO>> getAllRequests() {
        return ResponseEntity.ok(esignatureService.getAllRequests());
    }

    @GetMapping("/employee/{employeeId}")
    @PreAuthorize("hasRole('ADMIN') or hasRole('HR') or hasRole('MANAGER')")
    public ResponseEntity<List<ESignatureRequestDTO>> getEmployeeRequests(
            @PathVariable Long employeeId) {
        return ResponseEntity.ok(esignatureService.getEmployeeRequests(employeeId));
    }

    @PostMapping("/webhook")
    public ResponseEntity<String> handleWebhook(@RequestBody Map<String, String> body) {
        String envelopeId = body.get("envelopeId");
        String status = body.get("status");
        if (envelopeId == null || status == null) {
            return ResponseEntity.badRequest().body("Missing envelopeId or status");
        }
        esignatureService.handleWebhook(envelopeId, status);
        return ResponseEntity.ok("OK");
    }
}
