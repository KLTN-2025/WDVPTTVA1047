package com.finalproject.cinema.dto.response;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class SeatInfoResponse {
    private Long seatId;
    private Integer colIndex;
    private String seatTypeName;
    private Long seatTypeId; // Để xác định loại ghế (3 = ghế đôi)
    private BigDecimal price;
    private String status; // AVAILABLE, HELD, BOOKED, BLOCKED
    private boolean selectable;
    private Long coupleSeatId; // ID của ghế bên cạnh (nếu là ghế đôi)
}
