package com.wissen.employee.onboarding.portal.eos.auth;

import com.wissen.employee.onboarding.portal.eos.entity.Role;
import com.wissen.employee.onboarding.portal.eos.entity.User;
import com.wissen.employee.onboarding.portal.eos.enums.RoleType;

import com.wissen.employee.onboarding.portal.eos.repository.RoleRepository;
import com.wissen.employee.onboarding.portal.eos.repository.UserRepository;

import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import com.wissen.employee.onboarding.portal.eos.security.CustomUserPrincipal;
import com.wissen.employee.onboarding.portal.eos.security.JwtTokenProvider;

import lombok.RequiredArgsConstructor;

import org.springframework.security.authentication.AuthenticationManager;

import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;

import org.springframework.security.crypto.password.PasswordEncoder;

import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor

public class AuthServiceImpl
        implements AuthService {

    private final UserRepository
            userRepository;

    private final RoleRepository
            roleRepository;

    private final PasswordEncoder
            passwordEncoder;

    private final JwtTokenProvider
            jwtTokenProvider;

    private final AuthenticationManager
            authenticationManager;

    @Override
    public AuthResponse register(
            RegisterRequest request
    ) {

        if (userRepository.existsByEmail(
                request.getEmail()
        )) {

            throw new RuntimeException(
                    "Email already exists"
            );
        }

        // Prevent privilege escalation: public self-registration may only create
        // EMPLOYEE accounts. ADMIN/HR/MANAGER must be provisioned by an admin
        // (or seeded on startup).
        RoleType requestedRole =
                request.getRole() == null
                        ? RoleType.EMPLOYEE
                        : request.getRole();

        if (requestedRole != RoleType.EMPLOYEE) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Public registration can only create EMPLOYEE accounts."
            );
        }

        Role role =
                roleRepository
                        .findByName(
                                requestedRole
                        )

                        .orElseThrow(() ->

                                new RuntimeException(
                                        "Role not found"
                                )
                        );

        User user = User.builder()

                .fullName(
                        request.getFullName()
                )

                .email(
                        request.getEmail()
                )

                .password(
                        passwordEncoder.encode(
                                request.getPassword()
                        )
                )

                .role(role)

                .build();

        userRepository.save(user);

        String token =
                jwtTokenProvider.generateToken(

                        new CustomUserPrincipal(user)
                );

        return AuthResponse.builder()

                .token(token)

                .email(user.getEmail())

                .role(
                        user.getRole()
                                .getName()
                                .name()
                )

                .firstLogin(
                        user.getFirstLogin()
                )

                .build();
    }

    @Override
    public AuthResponse login(
            LoginRequest request
    ) {

        authenticationManager.authenticate(

                new UsernamePasswordAuthenticationToken(

                        request.getEmail(),

                        request.getPassword()
                )
        );

        User user =
                userRepository
                        .findByEmail(
                                request.getEmail()
                        )

                        .orElseThrow(() ->

                                new RuntimeException(
                                        "User not found"
                                )
                        );

        String token =
                jwtTokenProvider.generateToken(

                        new CustomUserPrincipal(user)
                );

        return AuthResponse.builder()

                .token(token)

                .email(user.getEmail())

                .role(
                        user.getRole()
                                .getName()
                                .name()
                )

                .firstLogin(
                        user.getFirstLogin()
                )

                .build();
    }
}