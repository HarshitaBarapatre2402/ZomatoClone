package com.example.restaurant_service.config;

import com.example.restaurant_service.security.HeaderFilter;
import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

@Configuration
@RequiredArgsConstructor
public class SecurityConfig {

    private final HeaderFilter headerFilter;

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        return http
                .csrf(csrf -> csrf.disable())
                // Ensure CORS is handled if you test services individually
                .cors(cors -> {})
                .authorizeHttpRequests(auth -> auth
                        // Authorities match your Enum: ROLE_ADMIN, ROLE_RESTAURANT
                        .requestMatchers("/api/admin/**").permitAll()
                        .requestMatchers("/restaurant-partner/**").hasAuthority("ROLE_RESTAURANT")

                        // Public endpoints
                        .requestMatchers("/uploads/**", "/restaurants/**", "/api/public/**").permitAll()

                        // Swagger/OpenAPI (Optional: useful for testing)
                        .requestMatchers("/v3/api-docs/**", "/swagger-ui/**").permitAll()

                        .anyRequest().authenticated()
                )
                .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .addFilterBefore(headerFilter, UsernamePasswordAuthenticationFilter.class)
                .build();
    }
}
