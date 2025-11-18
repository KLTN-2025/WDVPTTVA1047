package com.finalproject.cinema.dto.response;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class RevenueChartDataResponse {
    private String period; // "Tháng 1", "2024-06-01", etc.
    private BigDecimal revenue;
    private Long tickets;
    private Long movies;
}






