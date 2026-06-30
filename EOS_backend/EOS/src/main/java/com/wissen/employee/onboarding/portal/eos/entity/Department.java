package com.wissen.employee.onboarding.portal.eos.entity;

import jakarta.persistence.*;

import lombok.*;

@Entity
@Table(name = "departments")

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder

public class Department {

    @Id
    @GeneratedValue(strategy =
            GenerationType.IDENTITY)

    private Long id;

    @Column(unique = true)

    private String name;
}