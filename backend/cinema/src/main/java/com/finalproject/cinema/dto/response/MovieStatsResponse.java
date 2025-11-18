package com.finalproject.cinema.dto.response;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class MovieStatsResponse {
    private Long movieId;
    private long ticketsSold; // CONFIRMED items
    private BigDecimal revenue; // Sum price or total from items
}








