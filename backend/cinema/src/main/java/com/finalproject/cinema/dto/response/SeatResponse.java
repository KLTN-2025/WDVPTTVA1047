package com.finalproject.cinema.dto.response;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class SeatResponse {
    private Long seatId;
    private Long roomId;
    private String rowLabel;
    private Integer seatNumber;
    private String seatCode;
    private Integer rowIndex;
    private Integer colIndex;
    private String seatType;
    private BigDecimal priceModifier;
}
