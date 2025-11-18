package com.finalproject.cinema.dto.response;

import com.finalproject.cinema.entity.SeatType;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class SeatTypeResponse {
    private Long seatTypeId;
    private SeatType.SeatTypeCode code;
    private String name;
    private BigDecimal priceModifier;
}
