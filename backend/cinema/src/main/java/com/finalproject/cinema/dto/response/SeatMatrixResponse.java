package com.finalproject.cinema.dto.response;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class SeatMatrixResponse {
    private Long showtimeId;
    private Long roomId;
    private String roomName;
    private List<SeatRowResponse> seatRows;
}
