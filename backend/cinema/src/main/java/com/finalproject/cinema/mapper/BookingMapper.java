package com.finalproject.cinema.mapper;

import com.finalproject.cinema.dto.response.BookingResponse;
import com.finalproject.cinema.dto.response.BookingItemResponse;
import com.finalproject.cinema.entity.Booking;
import com.finalproject.cinema.entity.BookingItem;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.stream.Collectors;

@Component
public class BookingMapper {
    
    public BookingResponse toDTO(Booking booking) {
        if (booking == null) {
            return null;
        }
        
        BookingResponse dto = new BookingResponse();
        dto.setBookingId(booking.getBookingId());
        dto.setUserId(booking.getUser() != null ? booking.getUser().getUserId() : null);
        dto.setStatus(booking.getStatus());
        dto.setTotalAmount(booking.getTotalAmount());
        dto.setCreatedAt(booking.getCreatedAt());
        dto.setUpdatedAt(booking.getUpdatedAt());
        
        // Lấy thông tin showtime từ bookingItem đầu tiên
        if (booking.getBookingItems() != null && !booking.getBookingItems().isEmpty()) {
            BookingItem firstItem = booking.getBookingItems().get(0);
            if (firstItem.getShowtimeSeat() != null && firstItem.getShowtimeSeat().getShowtime() != null) {
                var showtime = firstItem.getShowtimeSeat().getShowtime();
                dto.setShowtimeId(showtime.getShowtimeId());
                dto.setMovieName(showtime.getMovie() != null ? showtime.getMovie().getMovieName() : null);
                dto.setRoomName(showtime.getRoom() != null ? showtime.getRoom().getRoomName() : null);
                dto.setShowtimeStartTime(showtime.getStartTime());
            }
        }
        
        return dto;
    }
    
    public BookingItemResponse toItemDTO(BookingItem bookingItem) {
        if (bookingItem == null) {
            return null;
        }
        
        BookingItemResponse dto = new BookingItemResponse();
        dto.setItemId(bookingItem.getItemId());
        dto.setBookingId(bookingItem.getBooking().getBookingId());
        dto.setPrice(bookingItem.getPrice());
        dto.setStatus(bookingItem.getStatus());
        
        // Thông tin bổ sung từ showtimeSeat
        if (bookingItem.getShowtimeSeat() != null) {
            dto.setShowtimeSeatId(bookingItem.getShowtimeSeat().getShowtimeSeatId());
            if (bookingItem.getShowtimeSeat().getSeat() != null) {
                dto.setSeatId(bookingItem.getShowtimeSeat().getSeat().getSeatId());
                dto.setSeatType(bookingItem.getShowtimeSeat().getSeat().getSeatType() != null ? 
                    bookingItem.getShowtimeSeat().getSeat().getSeatType().getName() : null);
            }
        }
        
        return dto;
    }
    
    public List<BookingItemResponse> toItemDTOList(List<BookingItem> bookingItems) {
        if (bookingItems == null) {
            return null;
        }
        
        return bookingItems.stream()
                .map(this::toItemDTO)
                .collect(Collectors.toList());
    }
    
    public List<BookingResponse> toDTOList(List<Booking> bookings) {
        if (bookings == null) {
            return null;
        }
        
        return bookings.stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }
}
