package com.finalproject.cinema.config;

import com.finalproject.cinema.filter.JwtAuthenticationFilter;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;

import java.util.Arrays;

@Configuration
@EnableWebSecurity
@EnableMethodSecurity(prePostEnabled = true)
public class SecurityConfig  {
    @Autowired
    private JwtAuthenticationFilter jwtAuthenticationFilter;



    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
                // CORS configuration
                .cors(cors -> cors.configurationSource(request -> {
                    CorsConfiguration corsConfig = new CorsConfiguration();
                    corsConfig.setAllowedOrigins(Arrays.asList("http://localhost:5173"));
                    corsConfig.setAllowedMethods(Arrays.asList("GET", "POST", "PUT", "DELETE", "OPTIONS", "PATCH"));
                    corsConfig.setAllowedHeaders(Arrays.asList("Authorization", "Content-Type", "X-Requested-With", "Accept", "Origin", "Access-Control-Request-Method", "Access-Control-Request-Headers"));
                    corsConfig.setExposedHeaders(Arrays.asList("Authorization", "Content-Type", "Access-Control-Allow-Origin", "Access-Control-Allow-Credentials"));
                    corsConfig.setAllowCredentials(true);
                    corsConfig.setMaxAge(3600L);
                    return corsConfig;
                }))
                // CSRF configuration
                .csrf(csrf -> csrf.disable())
                // Disable default login UIs for API
                .formLogin(form -> form.disable())
                .httpBasic(basic -> basic.disable())

                // Authorization and Role-based protection
                .authorizeHttpRequests(authz -> authz
                                // Public endpoints
                                .requestMatchers("/", "/api/public/**", "/api/test/**",
                                        "/api/homepage/**"
                                        ).permitAll()
                                
                                // Movie endpoints
                                .requestMatchers("/api/types/**").permitAll()
                                .requestMatchers("/api/rooms/**").permitAll()
                                .requestMatchers("/api/showtimes/**").permitAll()
                                .requestMatchers("/api/seats/**").permitAll()
                                .requestMatchers("/api/auth/**").permitAll()
                                .requestMatchers("/api/movie-detail/**").permitAll()
                                .requestMatchers("/api/vouchers/**").permitAll()
                                .requestMatchers("/api/payments/webhook").permitAll()
                                .requestMatchers("/api/ai/**").permitAll()
                                .requestMatchers("/api/payments/links/with-voucher").authenticated()
                                
                                // Booking public endpoints (xem showtime và seat matrix)
                                .requestMatchers("/api/bookings/movies/*/showtimes").permitAll()
                                .requestMatchers("/api/bookings/showtimes/*/seats").permitAll()
                                
                                // Admin only endpoints
                                .requestMatchers("/api/admin/**").hasRole("ADMIN")
                                .requestMatchers("/api/admin/vouchers/**").hasRole("ADMIN")
                                
                                // User authenticated endpoints
                                .requestMatchers("/api/bookings/my-bookings/**").authenticated()
                                .requestMatchers("/api/bookings/{id}").authenticated()
                                .requestMatchers("/api/bookings/{id}/cancel").authenticated()
                                .requestMatchers("/api/bookings").authenticated()
                                .requestMatchers("/api/user/**").authenticated()
                                .anyRequest().authenticated()
                )
                .exceptionHandling(exceptionHandling ->
                        exceptionHandling
                                .authenticationEntryPoint((request, response, authException) -> {
                                    response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
                                    response.setContentType("application/json;charset=UTF-8");
                                    response.getWriter().write("{\"message\":\"Unauthorized\"}");
                                })
                                .accessDeniedHandler((request, response, ex) -> {
                                    response.setStatus(HttpServletResponse.SC_FORBIDDEN);
                                    response.setContentType("application/json;charset=UTF-8");
                                    response.getWriter().write("{\"message\":\"Access Denied: Insufficient permissions!\"}");
                                })
                )

                // Add JWT Authentication Filter
                .addFilterBefore(jwtAuthenticationFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }

    // Password encoder for handling encryption
    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    // Authentication Manager Bean
    @Bean
    public AuthenticationManager authenticationManager(AuthenticationConfiguration config) throws Exception {
        return config.getAuthenticationManager();
    }

}
