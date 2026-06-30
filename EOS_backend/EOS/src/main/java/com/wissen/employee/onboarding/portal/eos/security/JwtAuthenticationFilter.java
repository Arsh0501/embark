package com.wissen.employee.onboarding.portal.eos.security;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import lombok.RequiredArgsConstructor;

import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;

import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;

import org.springframework.stereotype.Component;

import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;

@Component
@RequiredArgsConstructor

public class JwtAuthenticationFilter
        extends OncePerRequestFilter {

    private final JwtTokenProvider
            jwtTokenProvider;

    private final CustomUserDetailsService
            customUserDetailsService;

    @Override
    protected void doFilterInternal(

            HttpServletRequest request,

            HttpServletResponse response,

            FilterChain filterChain

    ) throws ServletException, IOException {

        String path =
                request.getServletPath();

        /*
         * PUBLIC AUTH ENDPOINTS
         * Skip JWT validation completely
         */

        if (

                path.equals("/api/auth/register")

                        ||

                        path.equals("/api/auth/login")

        ) {

            filterChain.doFilter(
                    request,
                    response
            );

            return;
        }

        /*
         * GET AUTHORIZATION HEADER
         */

        final String authHeader =
                request.getHeader("Authorization");

        /*
         * NO TOKEN PRESENT
         */

        if (

                authHeader == null

                        ||

                        !authHeader.startsWith("Bearer ")

        ) {

            filterChain.doFilter(
                    request,
                    response
            );

            return;
        }

        /*
         * EXTRACT JWT TOKEN
         */

        final String jwt =
                authHeader.substring(7);

        /*
         * EXTRACT USER EMAIL
         */

        final String email =
                jwtTokenProvider.extractUsername(jwt);

        /*
         * AUTHENTICATE USER
         */

        if (

                email != null

                        &&

                        SecurityContextHolder
                                .getContext()
                                .getAuthentication()
                                == null

        ) {

            UserDetails userDetails =

                    customUserDetailsService
                            .loadUserByUsername(email);

            if (

                    jwtTokenProvider.isTokenValid(
                            jwt,
                            userDetails
                    )

            ) {

                UsernamePasswordAuthenticationToken authToken =

                        new UsernamePasswordAuthenticationToken(

                                userDetails,

                                null,

                                userDetails.getAuthorities()
                        );

                authToken.setDetails(

                        new WebAuthenticationDetailsSource()
                                .buildDetails(request)
                );

                SecurityContextHolder
                        .getContext()
                        .setAuthentication(authToken);
            }
        }

        /*
         * CONTINUE FILTER CHAIN
         */

        filterChain.doFilter(
                request,
                response
        );
    }
}