package com.finalproject.cinema.dto.response;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class RevenueOverviewResponse {
    private BigDecimal totalRevenue;
    private Long totalTickets;
    private Long totalMovies;
    private Double growthRate; // Tăng trưởng (%)
}






