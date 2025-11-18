package com.finalproject.cinema.controller;

import com.finalproject.cinema.dto.request.BookingRequest;
import com.finalproject.cinema.dto.response.ApiResponse;
import com.finalproject.cinema.service.BookingService;
import com.finalproject.cinema.utils.SecurityUtil;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/bookings")
public class BookingController {

    @Autowired
    private BookingService bookingService;

    // ============= GET SHOWTIMES BY MOVIE =============
    @GetMapping("/movies/{movieId}/showtimes")
    public ResponseEntity<ApiResponse> getShowtimesByMovie(@PathVariable Long movieId) {
        return bookingService.getShowtimesByMovie(movieId);
    }


    // ============= GET SEAT MATRIX FOR SHOWTIME =============
    @GetMapping("/showtimes/{showtimeId}/seats")
    public ResponseEntity<ApiResponse> getSeatMatrix(@PathVariable Long showtimeId) {
        return bookingService.getSeatMatrix(showtimeId);
    }

    // ============= CREATE BOOKING =============
    @PostMapping
    public ResponseEntity<ApiResponse> createBooking(@Valid @RequestBody BookingRequest bookingRequest) {
        try {
            // Lấy userId từ SecurityContext
            Long userId = SecurityUtil.getCurrentUserId();
            
            if (userId == null) {
                return ResponseEntity.status(401)
                        .body(new ApiResponse("User not authenticated", null));
            }
            
            return bookingService.createBooking(userId, bookingRequest);
            
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(new ApiResponse("Error creating booking: " + e.getMessage(), null));
        }
    }


    // ============= GET USER'S BOOKINGS =============
    @GetMapping("/my-bookings")
    public ResponseEntity<ApiResponse> getMyBookings() {
        try {
            Long userId = SecurityUtil.getCurrentUserId();
            
            if (userId == null) {
                return ResponseEntity.status(401)
                        .body(new ApiResponse("User not authenticated", null));
            }
            
            return bookingService.getUserBookings(userId);
            
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(new ApiResponse("Error getting bookings: " + e.getMessage(), null));
        }
    }

    // ============= GET BOOKING DETAILS =============
    @GetMapping("/{bookingId}")
    public ResponseEntity<ApiResponse> getBookingDetails(@PathVariable Long bookingId) {
        try {
            Long userId = SecurityUtil.getCurrentUserId();
            
            if (userId == null) {
                return ResponseEntity.status(401)
                        .body(new ApiResponse("User not authenticated", null));
            }
            
            return bookingService.getBookingDetails(userId, bookingId);
            
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(new ApiResponse("Error getting booking details: " + e.getMessage(), null));
        }
    }

    // ============= CANCEL BOOKING =============
    @PutMapping("/{bookingId}/cancel")
    public ResponseEntity<ApiResponse> cancelBooking(@PathVariable Long bookingId) {
        try {
            Long userId = SecurityUtil.getCurrentUserId();
            
            if (userId == null) {
                return ResponseEntity.status(401)
                        .body(new ApiResponse("User not authenticated", null));
            }
            
            return bookingService.cancelBooking(userId, bookingId);
            
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(new ApiResponse("Error cancelling booking: " + e.getMessage(), null));
        }
    }
}
