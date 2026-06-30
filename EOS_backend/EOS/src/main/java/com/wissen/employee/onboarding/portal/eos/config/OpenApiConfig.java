package com.wissen.employee.onboarding.portal.eos.config;

import io.swagger.v3.oas.models.Components;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Contact;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.security.SecurityRequirement;
import io.swagger.v3.oas.models.security.SecurityScheme;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class OpenApiConfig {

    private static final String BEARER = "bearerAuth";

    @Bean
    public OpenAPI eosOpenAPI() {
        return new OpenAPI()
                .info(new Info()
                        .title("Embark — Employee Onboarding System API")
                        .version("1.0.0")
                        .description("""
                                REST API for Embark, an employee onboarding platform.

                                **Auth:** obtain a token from `POST /api/auth/login`, then click
                                **Authorize** and paste the token (Bearer scheme) to call secured endpoints.

                                Default admin (dev): `admin@eos.com` / `Admin@123`.""")
                        .contact(new Contact().name("Embark").url("https://github.com/Arsh0501/embark")))
                .addSecurityItem(new SecurityRequirement().addList(BEARER))
                .components(new Components().addSecuritySchemes(BEARER,
                        new SecurityScheme()
                                .name(BEARER)
                                .type(SecurityScheme.Type.HTTP)
                                .scheme("bearer")
                                .bearerFormat("JWT")));
    }
}
