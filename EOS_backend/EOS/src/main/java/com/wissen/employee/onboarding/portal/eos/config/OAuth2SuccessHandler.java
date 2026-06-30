package com.wissen.employee.onboarding.portal.eos.config;

import com.wissen.employee.onboarding.portal.eos.entity.Role;
import com.wissen.employee.onboarding.portal.eos.entity.User;
import com.wissen.employee.onboarding.portal.eos.enums.RoleType;
import com.wissen.employee.onboarding.portal.eos.repository.RoleRepository;
import com.wissen.employee.onboarding.portal.eos.repository.UserRepository;
import com.wissen.employee.onboarding.portal.eos.security.CustomUserDetailsService;
import com.wissen.employee.onboarding.portal.eos.security.JwtTokenProvider;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.oauth2.client.authentication.OAuth2AuthenticationToken;
import org.springframework.security.web.authentication.AuthenticationSuccessHandler;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.util.Map;

@Component
@RequiredArgsConstructor
@Slf4j
public class OAuth2SuccessHandler implements AuthenticationSuccessHandler {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final JwtTokenProvider jwtTokenProvider;
    private final CustomUserDetailsService customUserDetailsService;

    @Override
    public void onAuthenticationSuccess(
            HttpServletRequest request,
            HttpServletResponse response,
            Authentication authentication
    ) throws IOException {
        OAuth2AuthenticationToken oauthToken = (OAuth2AuthenticationToken) authentication;
        Map<String, Object> attributes = oauthToken.getPrincipal().getAttributes();

        String email = (String) attributes.get("email");
        String name = (String) attributes.get("name");
        String provider = oauthToken.getAuthorizedClientRegistrationId();

        if (email == null) {
            email = provider + "_" + attributes.get("sub") + "@oauth2.local";
        }

        if (name == null) {
            name = (String) attributes.get("login");
        }

        if (userRepository.findByEmail(email).isEmpty()) {
            Role empRole = roleRepository.findByName(RoleType.EMPLOYEE)
                    .orElseGet(() -> roleRepository.save(Role.builder().name(RoleType.EMPLOYEE).build()));
            User newUser = User.builder()
                    .email(email)
                    .fullName(name != null ? name : email)
                    .password("OAUTH2_" + provider)
                    .role(empRole)
                    .build();
            userRepository.save(newUser);
        }

        UserDetails userDetails = customUserDetailsService.loadUserByUsername(email);
        String jwt = jwtTokenProvider.generateToken(userDetails);

        String redirectUrl = "http://localhost:5173/oauth2/callback?token=" + jwt;
        log.info("OAuth2 login success for {} via {}", email, provider);
        response.sendRedirect(redirectUrl);
    }
}
