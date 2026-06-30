package com.wissen.employee.onboarding.portal.eos.service.impl;

import com.wissen.employee.onboarding.portal.eos.entity.EmailTemplate;
import com.wissen.employee.onboarding.portal.eos.repository.EmailTemplateRepository;
import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import com.wissen.employee.onboarding.portal.eos.service.EmailService;

import java.util.Map;

@Service
@RequiredArgsConstructor
@Slf4j
public class EmailServiceImpl implements EmailService {

    private final JavaMailSender mailSender;
    private final EmailTemplateRepository emailTemplateRepository;

    @Value("${spring.mail.from}")
    private String fromAddress;

    @Override
    @Async
    public void sendEmployeeCredentials(String email, String password) {
        sendWithTemplate(email, "welcome", Map.of("email", email, "password", password), "Welcome to Employee Onboarding System");
    }

    @Override
    @Async
    public void sendTemplatedEmail(String to, String templateName, Map<String, String> variables, String defaultSubject) {
        sendWithTemplate(to, templateName, variables, defaultSubject);
    }

    private void sendWithTemplate(String to, String templateName, Map<String, String> variables, String defaultSubject) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            helper.setFrom(fromAddress);
            helper.setTo(to);

            String subject = defaultSubject;
            String body = buildFallbackHtml(variables);

            EmailTemplate template = emailTemplateRepository.findByName(templateName).orElse(null);
            if (template != null) {
                if (template.getSubject() != null && !template.getSubject().isBlank()) {
                    subject = replaceVars(template.getSubject(), variables);
                }
                if (template.getBody() != null && !template.getBody().isBlank()) {
                    body = replaceVars(template.getBody(), variables);
                }
            }

            helper.setSubject(subject);
            helper.setText(body, true);
            mailSender.send(message);
            log.info("Email sent to {} using template '{}'", to, templateName);
        } catch (MessagingException e) {
            log.error("Email sending failed to {}: {}", to, e.getMessage());
        }
    }

    private String replaceVars(String text, Map<String, String> variables) {
        String result = text;
        for (Map.Entry<String, String> entry : variables.entrySet()) {
            result = result.replace("{{" + entry.getKey() + "}}", entry.getValue());
        }
        return result;
    }

    private String buildFallbackHtml(Map<String, String> vars) {
        String email = vars.getOrDefault("email", "");
        String password = vars.getOrDefault("password", "");
        String base = """
            <!DOCTYPE html>
            <html>
            <head><meta charset="UTF-8"></head>
            <body style="font-family: Arial, sans-serif; background-color: #f4f4f4; margin: 0; padding: 40px;">
                <div style="max-width: 600px; margin: auto; background: white; border-radius: 12px; overflow: hidden; box-shadow: 0 2px 12px rgba(0,0,0,0.1);">
                    <div style="background: linear-gradient(90deg, #4f46e5, #2563eb); padding: 40px; text-align: center;">
                        <h1 style="color: white; margin: 0; font-size: 28px;">Welcome to EOS</h1>
                        <p style="color: #c7d2fe; margin-top: 8px;">Employee Onboarding System</p>
                    </div>
                    <div style="padding: 40px;">
                        <p style="font-size: 16px; color: #333;">Hello,</p>
                        <p style="font-size: 16px; color: #333;">Your employee account has been created.</p>
                        <div style="background: #f8fafc; border-radius: 8px; padding: 24px; margin: 24px 0;">
                            <p style="margin: 0 0 12px;"><strong>Email:</strong> <span style="color: #4f46e5;">__EMAIL__</span></p>
                            <p style="margin: 0;"><strong>Password:</strong> <span style="color: #4f46e5;">__PASSWORD__</span></p>
                        </div>
                        <p style="font-size: 16px; color: #333;">Please login and complete your profile.</p>
                        <a href="http://localhost:5173" style="display: inline-block; background: #4f46e5; color: white; padding: 14px 32px; border-radius: 8px; text-decoration: none; font-weight: bold; margin-top: 16px;">Login Now</a>
                    </div>
                </div>
            </body>
            </html>
            """;
        return base.replace("__EMAIL__", email).replace("__PASSWORD__", password);
    }
}
