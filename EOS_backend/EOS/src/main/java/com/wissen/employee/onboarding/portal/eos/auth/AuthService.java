package com.wissen.employee.onboarding.portal.eos.auth;

public interface AuthService {

    AuthResponse register(
            RegisterRequest request
    );

    AuthResponse login(
            LoginRequest request
    );
}