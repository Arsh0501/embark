package com.wissen.employee.onboarding.portal.eos.controller;

import org.springframework.security.access.prepost.PreAuthorize;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;

import org.springframework.web.bind.annotation.RestController;

@RestController

@RequestMapping("/api/test")

public class TestController {

    @GetMapping("/admin")

    @PreAuthorize("hasRole('ADMIN')")

    public String adminApi() {

        return "ADMIN API Working";
    }

    @GetMapping("/hr")

    @PreAuthorize("hasRole('HR')")

    public String hrApi() {

        return "HR API Working";
    }

    @GetMapping("/employee")

    @PreAuthorize(

            "hasRole('EMPLOYEE') or hasRole('ADMIN')"

    )

    public String employeeApi() {

        return "EMPLOYEE API Working";
    }
}