package com.wissen.employee.onboarding.portal.eos.service;

import java.util.Map;

public interface EmailService {

    void sendEmployeeCredentials(
            String email,
            String password
    );

    void sendTemplatedEmail(String to, String templateName, Map<String, String> variables, String defaultSubject);
}