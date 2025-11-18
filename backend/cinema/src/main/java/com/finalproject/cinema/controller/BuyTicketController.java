package com.finalproject.cinema.controller;

import com.finalproject.cinema.dto.request.BookingRequest;
import com.finalproject.cinema.dto.request.ShowtimeRequest;
import com.finalproject.cinema.dto.response.ApiResponse;
import com.finalproject.cinema.service.BuyTicketService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/ticket")
public class BuyTicketController {

    @Autowired
    private BuyTicketService buyTicketService;

    // ========== SHOWTIME MANAGEMENT ==========

    
    /**
     * Lấy danh sách suất chiếu theo phim
     */
    @GetMapping("/showtimes/movie/{movieId}")
    public ResponseEntity<ApiResponse> getShowtimesByMovie(@PathVariable Long movieId) {
        return buyTicketService.getShowtimesByMovie(movieId);
    }
    
    /**
     * Lấy danh sách suất chiếu theo phòng
     */
    @GetMapping("/showtimes/room/{roomId}")
    public ResponseEntity<ApiResponse> getShowtimesByRoom(@PathVariable Long roomId) {
        return buyTicketService.getShowtimesByRoom(roomId);
    }
    
    /**
     * Lấy chi tiết suất chiếu
     */
    @GetMapping("/showtimes/{showtimeId}")
    public ResponseEntity<ApiResponse> getShowtimeById(@PathVariable Long showtimeId) {
        return buyTicketService.getShowtimeById(showtimeId);
    }
    
    /**
     * Lấy danh sách suất chiếu theo khoảng thời gian
     */
    @GetMapping("/showtimes/date-range")
    public ResponseEntity<ApiResponse> getShowtimesByDateRange(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime endDate) {
        return buyTicketService.getShowtimesByDateRange(startDate, endDate);
    }

    // ========== SEAT MANAGEMENT ==========
    
    /**
     * Lấy danh sách ghế của suất chiếu
     */
    @GetMapping("/showtimes/{showtimeId}/seats")
    public ResponseEntity<ApiResponse> getShowtimeSeats(@PathVariable Long showtimeId) {
        return buyTicketService.getShowtimeSeats(showtimeId);
    }
    
    /**
     * Lấy danh sách ghế trống của suất chiếu
     */
    @GetMapping("/showtimes/{showtimeId}/seats/available")
    public ResponseEntity<ApiResponse> getAvailableSeats(@PathVariable Long showtimeId) {
        return buyTicketService.getAvailableSeats(showtimeId);
    }
    
    /**
     * Giữ ghế tạm thời (hold seats)
     */
    @PostMapping("/seats/hold")
    public ResponseEntity<ApiResponse> holdSeats(@RequestBody List<Long> seatIds) {
        return buyTicketService.holdSeats(seatIds);
    }
    
    /**
     * Giải phóng ghế đã giữ
     */
    @PostMapping("/seats/release")
    public ResponseEntity<ApiResponse> releaseSeats(@RequestBody List<Long> seatIds) {
        return buyTicketService.releaseSeats(seatIds);
    }

    // ========== BOOKING MANAGEMENT ==========
    
    /**
     * Tạo booking mới
     */
    @PostMapping("/bookings")
    public ResponseEntity<ApiResponse> createBooking(@Valid @RequestBody BookingRequest request) {
        return buyTicketService.createBooking(request);
    }
    
    /**
     * Lấy danh sách booking của user
     */
    @GetMapping("/bookings/user/{userId}")
    public ResponseEntity<ApiResponse> getUserBookings(@PathVariable Long userId) {
        return buyTicketService.getUserBookings(userId);
    }
    
    /**
     * Lấy chi tiết booking
     */
    @GetMapping("/bookings/{bookingId}")
    public ResponseEntity<ApiResponse> getBookingById(@PathVariable Long bookingId) {
        return buyTicketService.getBookingById(bookingId);
    }
    
    /**
     * Hủy booking
     */
    @PutMapping("/bookings/{bookingId}/cancel")
    public ResponseEntity<ApiResponse> cancelBooking(@PathVariable Long bookingId) {
        return buyTicketService.cancelBooking(bookingId);
    }
    
    /**
     * Xác nhận thanh toán
     */
    @PutMapping("/bookings/{bookingId}/confirm-payment")
    public ResponseEntity<ApiResponse> confirmPayment(@PathVariable Long bookingId) {
        return buyTicketService.confirmPayment(bookingId);
    }

    // ========== SEARCH & FILTER ==========
    
    /**
     * Tìm kiếm suất chiếu theo tên phim
     */
    @GetMapping("/showtimes/search")
    public ResponseEntity<ApiResponse> searchShowtimes(
            @RequestParam(required = false) String movieName,
            @RequestParam(required = false) Long roomId,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime endDate) {
        return buyTicketService.searchShowtimes(movieName, roomId, startDate, endDate);
    }
    
    /**
     * Lấy danh sách phòng chiếu
     */
    @GetMapping("/rooms")
    public ResponseEntity<ApiResponse> getAllRooms() {
        return buyTicketService.getAllRooms();
    }
    
    /**
     * Lấy danh sách loại ghế
     */
    @GetMapping("/seat-types")
    public ResponseEntity<ApiResponse> getSeatTypes() {
        return buyTicketService.getSeatTypes();
    }

    @GetMapping("/all_room")
    public ResponseEntity<ApiResponse> getAllRoom(){
        return buyTicketService.getAllRoom();
    }
}
