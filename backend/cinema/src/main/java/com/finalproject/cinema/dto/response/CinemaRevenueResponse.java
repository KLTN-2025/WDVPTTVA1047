package com.finalproject.cinema.dto.response;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class CinemaRevenueResponse {
    private Long roomId;
    private String roomName;
    private BigDecimal revenue;
    private Long tickets;
    private Double percentage; // % của tổng doanh thu
}






