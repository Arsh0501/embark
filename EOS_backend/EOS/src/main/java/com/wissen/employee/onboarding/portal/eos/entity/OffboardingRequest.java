package com.wissen.employee.onboarding.portal.eos.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "offboarding_requests")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class OffboardingRequest {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private Long employeeId;

    @Column(nullable = false)
    private String reason;

    @Column(nullable = false)
    private String status;

    private Boolean itCleared;

    private Boolean financeCleared;

    private Boolean hrCleared;

    @Column(updatable = false)
    private LocalDateTime initiatedAt;

    private LocalDateTime completedAt;

    @PrePersist
    protected void onCreate() {
        initiatedAt = LocalDateTime.now();
        status = "PENDING_CLEARANCE";
        itCleared = false;
        financeCleared = false;
        hrCleared = false;
    }
}
