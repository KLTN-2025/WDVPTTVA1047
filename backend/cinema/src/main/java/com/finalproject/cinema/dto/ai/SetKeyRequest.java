package com.finalproject.cinema.dto.ai;

import lombok.Data;

@Data
public class SetKeyRequest {
    private String apiKey;
    private boolean persist = true;
}



