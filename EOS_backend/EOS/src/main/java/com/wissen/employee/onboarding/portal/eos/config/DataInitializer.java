package com.wissen.employee.onboarding.portal.eos.config;

import com.wissen.employee.onboarding.portal.eos.entity.EmailTemplate;
import com.wissen.employee.onboarding.portal.eos.entity.Role;
import com.wissen.employee.onboarding.portal.eos.entity.User;
import com.wissen.employee.onboarding.portal.eos.enums.RoleType;
import com.wissen.employee.onboarding.portal.eos.repository.EmailTemplateRepository;
import com.wissen.employee.onboarding.portal.eos.repository.RoleRepository;
import com.wissen.employee.onboarding.portal.eos.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
@Slf4j
public class DataInitializer implements CommandLineRunner {

    private final RoleRepository roleRepository;
    private final EmailTemplateRepository emailTemplateRepository;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.admin.name}")
    private String adminName;

    @Value("${app.admin.email}")
    private String adminEmail;

    @Value("${app.admin.password}")
    private String adminPassword;

    @Override
    public void run(String... args) {
        for (RoleType type : RoleType.values()) {
            if (roleRepository.findByName(type).isEmpty()) {
                roleRepository.save(Role.builder().name(type).build());
                log.info("Seeded role: {}", type);
            }
        }

        // Seed a default admin so the app always has at least one usable login.
        if (userRepository.findByEmail(adminEmail).isEmpty()) {
            Role adminRole = roleRepository.findByName(RoleType.ADMIN)
                    .orElseThrow(() -> new IllegalStateException("ADMIN role not seeded"));

            User admin = User.builder()
                    .fullName(adminName)
                    .username("admin")
                    .email(adminEmail)
                    .password(passwordEncoder.encode(adminPassword))
                    .role(adminRole)
                    .firstLogin(false)
                    .build();

            userRepository.save(admin);
            log.info("Seeded default admin user: {}", adminEmail);
        }

        if (emailTemplateRepository.findByName("welcome").isEmpty()) {
            EmailTemplate template = EmailTemplate.builder()
                    .name("welcome")
                    .subject("Welcome to Employee Onboarding System")
                    .body("""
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
                                    <p style="font-size: 16px; color: #333;">Your employee account has been created. Please use the credentials below to log in.</p>
                                    <div style="background: #f8fafc; border-radius: 8px; padding: 24px; margin: 24px 0;">
                                        <p style="margin: 0 0 12px;"><strong>Email:</strong> <span style="color: #4f46e5;">{{email}}</span></p>
                                        <p style="margin: 0;"><strong>Password:</strong> <span style="color: #4f46e5;">{{password}}</span></p>
                                    </div>
                                    <p style="font-size: 16px; color: #333;">Please login and complete your profile to get started.</p>
                                    <a href="http://localhost:5173" style="display: inline-block; background: #4f46e5; color: white; padding: 14px 32px; border-radius: 8px; text-decoration: none; font-weight: bold; margin-top: 16px;">Login Now</a>
                                    <p style="font-size: 14px; color: #888; margin-top: 32px;">If you didn't expect this email, please ignore it.</p>
                                </div>
                            </div>
                        </body>
                        </html>
                        """)
                    .variables("email, password")
                    .build();
            emailTemplateRepository.save(template);
            log.info("Seeded email template: welcome");
        }
    }
}
