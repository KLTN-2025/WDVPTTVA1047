package com.finalproject.cinema.dto.response;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class SeatRowResponse {
    private Integer rowIndex;
    private List<SeatInfoResponse> seats;
}
