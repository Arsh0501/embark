package com.wissen.employee.onboarding.portal.eos.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "document_templates")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class DocumentTemplate {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String name;
    @Column(columnDefinition = "TEXT")
    private String description;
    @Column(name = "category_id")
    private Long categoryId;
    @Column(columnDefinition = "TEXT")
    private String content;
    private String createdBy;
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
    }
}
