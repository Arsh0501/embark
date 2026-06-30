package com.wissen.employee.onboarding.portal.eos.service;

import com.wissen.employee.onboarding.portal.eos.dto.ESignatureRequestDTO;

import java.util.List;

public interface ESignatureService {

    ESignatureRequestDTO sendForSigning(Long employeeId, String documentName);

    ESignatureRequestDTO handleWebhook(String envelopeId, String status);

    List<ESignatureRequestDTO> getAllRequests();

    List<ESignatureRequestDTO> getEmployeeRequests(Long employeeId);
}
