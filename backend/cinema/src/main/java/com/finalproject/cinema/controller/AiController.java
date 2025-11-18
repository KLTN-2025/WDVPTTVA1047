package com.finalproject.cinema.controller;

import com.finalproject.cinema.dto.ai.ChatRequest;
import com.finalproject.cinema.service.AiKeyStore;
import com.finalproject.cinema.service.AiService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/ai")
public class AiController {
    private final AiService aiService;
    private final AiKeyStore aiKeyStore;

    public AiController(AiService aiService, AiKeyStore aiKeyStore) {
        this.aiService = aiService;
        this.aiKeyStore = aiKeyStore;
    }

    @PostMapping("/chat")
    public ResponseEntity<String> chat(@RequestBody ChatRequest request) throws Exception {
        return aiService.chat(request);
    }

    @GetMapping("/config")
    public ResponseEntity<?> getConfig() {
        return ResponseEntity.ok().body(
                java.util.Map.of("hasKey", aiKeyStore.hasKey())
        );
    }
}


