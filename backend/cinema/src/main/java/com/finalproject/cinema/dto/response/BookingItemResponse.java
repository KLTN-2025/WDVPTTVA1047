package com.finalproject.cinema.dto.response;

import com.finalproject.cinema.entity.BookingItem;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class BookingItemResponse {
    private Long itemId;
    private Long bookingId;
    private Long showtimeSeatId;  // ID của showtimeSeat
    private Long seatId;
    private BigDecimal price;
    private BookingItem.BookingItemStatus status;
    
    // Thông tin bổ sung
    private String seatCode;
    private String seatType;
}
