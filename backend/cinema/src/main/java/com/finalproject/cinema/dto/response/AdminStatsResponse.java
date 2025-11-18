package com.finalproject.cinema.dto.response;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class AdminStatsResponse {
    // Overview
    private long ticketsToday;
    private long ticketsYesterday;
    private long ticketsLast7Days;
    private long ticketsLast30Days;

    private BigDecimal revenueToday;
    private BigDecimal revenueYesterday;
    private BigDecimal revenueLast7Days;
    private BigDecimal revenueLast30Days;
}








