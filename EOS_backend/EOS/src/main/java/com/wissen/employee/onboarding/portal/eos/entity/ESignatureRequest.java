package com.wissen.employee.onboarding.portal.eos.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "esignature_requests")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class ESignatureRequest {

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private Long employeeId;

    private String employeeName;

    private String employeeEmail;

    @Column(nullable = false)
    private String documentName;

    @Column(nullable = false)
    private String envelopeId;

    @Column(nullable = false)
    private String status;

    private String signedUrl;

    private LocalDateTime sentAt;

    private LocalDateTime signedAt;

    @PrePersist
    protected void onCreate() {
        sentAt = LocalDateTime.now();
        status = "SENT";
    }
}
