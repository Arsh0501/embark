package com.wissen.employee.onboarding.portal.eos.entity;

import jakarta.persistence.*;

import lombok.*;

import java.time.LocalDate;

@Entity
@Table(name = "documents")

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder

public class Document {

    @Id
    @GeneratedValue(strategy =
            GenerationType.IDENTITY)

    private Long id;

    private String documentName;

    private String fileName;

    private String fileType;

    private String filePath;

    private String verificationStatus;

    private LocalDate expiryDate;

    @Column(name = "category_id")
    private Long categoryId;

    @ManyToOne(fetch = FetchType.LAZY)

    @JoinColumn(name = "employee_id")

    private Employee employee;
}