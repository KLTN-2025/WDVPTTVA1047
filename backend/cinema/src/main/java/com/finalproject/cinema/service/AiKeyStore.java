package com.finalproject.cinema.service;

import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

@Service
@Slf4j
public class AiKeyStore {
    @Value("${openai.api.key:}")
    private String propertyKey;

    public String getKey() {
        return propertyKey;
    }

    public boolean hasKey() {
        return propertyKey != null && !propertyKey.isBlank();
    }
}



