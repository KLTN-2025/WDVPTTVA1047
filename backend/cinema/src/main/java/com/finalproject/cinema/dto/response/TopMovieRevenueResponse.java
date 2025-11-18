package com.finalproject.cinema.dto.response;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class TopMovieRevenueResponse {
    private Long movieId;
    private String movieName;
    private BigDecimal revenue;
    private Long tickets;
    private Double percentage; // % của tổng doanh thu
}






