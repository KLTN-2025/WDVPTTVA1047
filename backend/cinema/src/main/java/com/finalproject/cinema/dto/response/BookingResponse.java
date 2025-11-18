package com.finalproject.cinema.dto.response;

import com.finalproject.cinema.entity.Booking;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class BookingResponse {
    private Long bookingId;
    private Long userId;
    private Long showtimeId;
    private String bookingCode;
    private Booking.BookingStatus status;
    private BigDecimal totalAmount;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private List<BookingItemResponse> bookingItems;
    
    // Thông tin bổ sung
    private String movieName;
    private String roomName;
    private LocalDateTime showtimeStartTime;
    
    // Thông tin thanh toán
    private String checkoutUrl; // URL thanh toán PayOS
}