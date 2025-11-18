package com.finalproject.cinema.dto.request;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;

import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class BookingRequest {
    @NotNull(message = "Showtime ID không được để trống")
    private Long showTimeId;
    
    @NotEmpty(message = "Danh sách ghế không được để trống")
    private List<Long> seatIDs;
}
