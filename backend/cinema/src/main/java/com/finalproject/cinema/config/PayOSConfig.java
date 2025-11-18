package com.finalproject.cinema.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import vn.payos.PayOS;

@Configuration
public class PayOSConfig {

    @Value("${payos.client-id}")
    private String clientId;

    @Value("${payos.api-key}")
    private String apiKey;

    @Value("${payos.checksum-key}")
    private String checksumKey;

    @Value("${payos.api-url:https://api.payos.vn}")
    private String apiUrl;

    @Bean
    public PayOS payOS() {
        // PayOS SDK 2.0.0 constructor: PayOS(clientId, apiKey, checksumKey)
        // If apiUrl is needed, it might be passed as 4th parameter or set separately
        // Based on PayOS SDK 2.0.0 documentation
        return new PayOS(clientId, apiKey, checksumKey);
    }
}

