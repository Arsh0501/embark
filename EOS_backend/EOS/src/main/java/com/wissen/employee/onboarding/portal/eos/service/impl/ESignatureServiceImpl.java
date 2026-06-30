package com.wissen.employee.onboarding.portal.eos.service.impl;

import com.wissen.employee.onboarding.portal.eos.audit.AuditService;
import com.wissen.employee.onboarding.portal.eos.dto.ESignatureRequestDTO;
import com.wissen.employee.onboarding.portal.eos.entity.ESignatureRequest;
import com.wissen.employee.onboarding.portal.eos.entity.Employee;
import com.wissen.employee.onboarding.portal.eos.exception.ResourceNotFoundException;
import com.wissen.employee.onboarding.portal.eos.repository.ESignatureRepository;
import com.wissen.employee.onboarding.portal.eos.repository.EmployeeRepository;
import com.wissen.employee.onboarding.portal.eos.service.ESignatureService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class ESignatureServiceImpl implements ESignatureService {

    private final ESignatureRepository esignatureRepository;
    private final EmployeeRepository employeeRepository;
    private final AuditService auditService;

    @Override
    @Transactional
    public ESignatureRequestDTO sendForSigning(Long employeeId, String documentName) {
        Employee employee = employeeRepository.findById(employeeId)
                .orElseThrow(() -> new ResourceNotFoundException("Employee not found"));

        String envelopeId = UUID.randomUUID().toString();

        String empName = employee.getFirstName() + " " + employee.getLastName();
        String empEmail = employee.getEmail();

        log.info("=== E-SIGNATURE (MOCK) ===");
        log.info("Sending '{}' to {} <{}>", documentName, empName, empEmail);
        log.info("Envelope ID: {}", envelopeId);
        log.info("In production, DocuSign SDK would create an envelope and send via email.");
        log.info("============================");

        ESignatureRequest request = ESignatureRequest.builder()
                .employeeId(employeeId)
                .employeeName(empName)
                .employeeEmail(empEmail)
                .documentName(documentName)
                .envelopeId(envelopeId)
                .status("SENT")
                .signedUrl("http://localhost:5173/mock-sign/" + envelopeId)
                .build();
        request = esignatureRepository.save(request);

        auditService.log("ESIGNATURE_SENT", "ESIGNATURE", request.getId(), "SYSTEM",
                "Sent '" + documentName + "' for signing to " + empName + " (" + empEmail + ")");

        return toDTO(request);
    }

    @Override
    @Transactional
    public ESignatureRequestDTO handleWebhook(String envelopeId, String status) {
        ESignatureRequest request = esignatureRepository.findAll().stream()
                .filter(r -> r.getEnvelopeId().equals(envelopeId))
                .findFirst()
                .orElseThrow(() -> new ResourceNotFoundException("Envelope not found: " + envelopeId));

        request.setStatus(status);
        if ("SIGNED".equalsIgnoreCase(status) || "COMPLETED".equalsIgnoreCase(status)) {
            request.setSignedAt(LocalDateTime.now());
            request.setStatus("SIGNED");
        }

        request = esignatureRepository.save(request);

        auditService.log("ESIGNATURE_" + status, "ESIGNATURE", request.getId(), "WEBHOOK",
                "Envelope " + envelopeId + " status: " + status);

        log.info("E-signature webhook: envelope {} status={}", envelopeId, status);
        return toDTO(request);
    }

    @Override
    public List<ESignatureRequestDTO> getAllRequests() {
        return esignatureRepository.findByOrderBySentAtDesc().stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    @Override
    public List<ESignatureRequestDTO> getEmployeeRequests(Long employeeId) {
        return esignatureRepository.findByEmployeeId(employeeId).stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    private ESignatureRequestDTO toDTO(ESignatureRequest r) {
        return ESignatureRequestDTO.builder()
                .id(r.getId()).employeeId(r.getEmployeeId())
                .employeeName(r.getEmployeeName()).employeeEmail(r.getEmployeeEmail())
                .documentName(r.getDocumentName()).envelopeId(r.getEnvelopeId())
                .status(r.getStatus()).signedUrl(r.getSignedUrl())
                .sentAt(r.getSentAt()).signedAt(r.getSignedAt())
                .build();
    }
}
