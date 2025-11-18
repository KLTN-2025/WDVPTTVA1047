package com.finalproject.cinema.controller;

import com.finalproject.cinema.dto.request.MovieRequest;
import com.finalproject.cinema.dto.request.ShowtimeRequest;
import com.finalproject.cinema.dto.response.ApiResponse;
import com.finalproject.cinema.entity.*;
import com.finalproject.cinema.service.AdminService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin")
public class AdminController {
    
    @Autowired
    private AdminService adminService;
    
    // ========== DASHBOARD ==========

    @GetMapping("/dashboard")
    public ResponseEntity<ApiResponse> getDashboard() {
        return adminService.getDashboardStats();
    }
    
    // ========== USER MANAGEMENT ==========
    
    @GetMapping("/users")
    public ResponseEntity<ApiResponse> getAllUsers() {
        return adminService.getAllUsers();
    }
    
    @GetMapping("/users/{id}/raw")
    public ResponseEntity<ApiResponse> getUserByIdRaw(@PathVariable Long id) {
        return adminService.getUserById(id);
    }
    
    @PutMapping("/users/{id}/status")
    public ResponseEntity<ApiResponse> updateUserStatus(@PathVariable Long id, 
                                               @RequestParam User.UserStatus status) {
        return adminService.updateUserStatus(id, status);
    }
    
    @DeleteMapping("/users/{id}")
    public ResponseEntity<ApiResponse> deleteUser(@PathVariable Long id) {
        return adminService.deleteUser(id);
    }
    
    @GetMapping("/users/{id}")
    public ResponseEntity<ApiResponse> getUserById(@PathVariable Long id) {
        return adminService.getUserById(id);
    }
    
    // ========== MOVIE MANAGEMENT ==========
    
    @GetMapping("/getAllMovies")
    public ResponseEntity<ApiResponse> getAllMovies() {
        return adminService.getAllMovies();
    }
    
    @GetMapping("/movies/status/{status}")
    public ResponseEntity<ApiResponse> getMoviesByStatus(@PathVariable Movie.MovieStatus status) {
        return adminService.getMoviesByStatus(status);
    }
    
    @GetMapping("/movies/{id}")
    public ResponseEntity<ApiResponse> getMovieById(@PathVariable Long id) {
        return adminService.getMovieById(id);
    }
    
    @PostMapping("/movies")
    public ResponseEntity<ApiResponse> createMovie(@RequestBody MovieRequest movie) {
        return adminService.createMovie(movie);
    }
    
    @PutMapping("/movies/{id}")
    public ResponseEntity<ApiResponse> updateMovie(@PathVariable Long id, @RequestBody MovieRequest movie) {
        return adminService.updateMovie(id, movie);
    }

    @GetMapping("/movies/types")
    public ResponseEntity<ApiResponse> getMovieTypes() {
        return adminService.getTypes();
    }
    
    @DeleteMapping("/movies/{id}")
    public ResponseEntity<ApiResponse> deleteMovie(@PathVariable Long id) {
        return adminService.deleteMovie(id);
    }

    @GetMapping("/movies/getMovies/{name}")
    public ResponseEntity<ApiResponse> getMovieByName(@PathVariable String name) {
        return adminService.getMoviesByName(name);
    }
    
    // ========== BOOKING MANAGEMENT ==========
    
    @GetMapping("/bookings")
    public ResponseEntity<ApiResponse> bookings(@RequestParam(defaultValue = "0") int page,
                          @RequestParam(defaultValue = "10") int size,
                          @RequestParam(required = false) Booking.BookingStatus status,
                          @RequestParam(required = false) String startDate,
                          @RequestParam(required = false) String endDate) {
        if (status != null) {
            return adminService.getBookingsByStatus(status);
        } else if (startDate != null && endDate != null) {
            return adminService.getBookingsByDateRange(java.time.LocalDateTime.parse(startDate), java.time.LocalDateTime.parse(endDate));
        }
        return adminService.getAllBookings(page, size);
    }
    
    @GetMapping("/bookings/{id}")
    public ResponseEntity<ApiResponse> getBookingById(@PathVariable Long id) {
        return adminService.getBookingById(id);
    }
    
    @PutMapping("/bookings/{id}/status")
    public ResponseEntity<ApiResponse> updateBookingStatus(@PathVariable Long id,
                                                      @RequestParam Booking.BookingStatus status) {
        return adminService.updateBookingStatus(id, status);
    }
    
    // ========== SHOWTIME MANAGEMENT ==========
    
    @GetMapping("/showtimes")
    public ResponseEntity<ApiResponse> showtimes(@RequestParam(defaultValue = "0") int page,
                           @RequestParam(defaultValue = "10") int size) {
        return adminService.getAllShowtimes(page, size);
    }
    
    @GetMapping("/showtimes/{id}")
    public ResponseEntity<ApiResponse> getShowtimeById(@PathVariable Long id) {
        return adminService.getShowtimeById(id);
    }
    
    @PostMapping("/createShowtime")
    public ResponseEntity<ApiResponse> createShowtime(@RequestBody ShowtimeRequest showtime) {
        return adminService.addShowtime(showtime);
    }
    
    @PutMapping("/showtimes/{id}/price")
    public ResponseEntity<ApiResponse> updateShowtimePrice(@PathVariable Long id, @RequestParam java.math.BigDecimal basePrice) {
        return adminService.updateShowtimePrice(id, basePrice);
    }
    
    @PutMapping("/showtimes/{id}")
    public ResponseEntity<ApiResponse> updateShowtime(@PathVariable Long id, @RequestBody ShowtimeRequest request) {
        return adminService.updateShowtime(id, request);
    }
    
    @DeleteMapping("/showtimes/{id}")
    public ResponseEntity<ApiResponse> deleteShowtime(@PathVariable Long id) {
        return adminService.deleteShowtime(id);
    }
    
    // ========== ROOM MANAGEMENT ==========
    
    @GetMapping("/rooms")
    public ResponseEntity<ApiResponse> rooms() {
        return adminService.getAllRooms();
    }
    
    @GetMapping("/rooms/{id}")
    public ResponseEntity<ApiResponse> getRoomById(@PathVariable Long id) {
        return adminService.getRoomById(id);
    }
    
    @PostMapping("/rooms")
    public ResponseEntity<ApiResponse> createRoom(@RequestBody Room room) {
        return adminService.createRoom(room);
    }
    
    @PutMapping("/rooms/{id}")
    public ResponseEntity<ApiResponse> updateRoom(@PathVariable Long id, @RequestBody Room room) {
        room.setRoomId(id);
        return adminService.updateRoom(room);
    }
    
    @DeleteMapping("/rooms/{id}")
    public ResponseEntity<ApiResponse> deleteRoom(@PathVariable Long id) {
        return adminService.deleteRoom(id);
    }
    
    // ========== TYPE MANAGEMENT ==========
    
    @GetMapping("/types")
    public ResponseEntity<ApiResponse> types() {
        return adminService.getAllTypes();
    }
    
    @GetMapping("/types/{id}")
    public ResponseEntity<ApiResponse> getTypeById(@PathVariable Long id) {
        return adminService.getTypeById(id);
    }
    
    @PostMapping("/types")
    public ResponseEntity<ApiResponse> createType(@RequestBody Type type) {
        return adminService.createType(type);
    }
    
    @PutMapping("/types/{id}")
    public ResponseEntity<ApiResponse> updateType(@PathVariable Long id, @RequestBody Type type) {
        type.setTypeId(id);
        return adminService.updateType(type);
    }
    
    @DeleteMapping("/types/{id}")
    public ResponseEntity<ApiResponse> deleteType(@PathVariable Long id) {
        return adminService.deleteType(id);
    }
    
    // ====== STATS ======
    @GetMapping("/stats/overview")
    public ResponseEntity<ApiResponse> statsOverview() {
        return adminService.getStatsOverview();
    }

    @GetMapping("/movies/{movieId}/stats")
    public ResponseEntity<ApiResponse> movieStats(@PathVariable Long movieId) {
        return adminService.getMovieStats(movieId);
    }
    
    // ====== SYSTEM CONFIG ======
    @GetMapping("/config/default-showtime-price")
    public ResponseEntity<ApiResponse> getDefaultShowtimePrice() {
        return adminService.getDefaultShowtimePrice();
    }
    
    @PutMapping("/config/default-showtime-price")
    public ResponseEntity<ApiResponse> updateDefaultShowtimePrice(@RequestParam java.math.BigDecimal price) {
        return adminService.updateDefaultShowtimePrice(price);
    }
    
    // ====== REVENUE MANAGEMENT ======
    @GetMapping("/revenue/overview")
    public ResponseEntity<ApiResponse> getRevenueOverview(@RequestParam(defaultValue = "2025") int year) {
        return adminService.getRevenueOverview(year);
    }
    
    @GetMapping("/revenue/chart")
    public ResponseEntity<ApiResponse> getRevenueChart(@RequestParam(defaultValue = "tháng") String period,
                                                       @RequestParam(defaultValue = "2025") int year) {
        return adminService.getRevenueChart(period, year);
    }
    
    @GetMapping("/revenue/top-movies")
    public ResponseEntity<ApiResponse> getTopMoviesRevenue(@RequestParam(defaultValue = "2025") int year,
                                                           @RequestParam(defaultValue = "5") int limit) {
        return adminService.getTopMoviesRevenue(year, limit);
    }
    
    @GetMapping("/revenue/by-room")
    public ResponseEntity<ApiResponse> getRevenueByRoom(@RequestParam(defaultValue = "2025") int year) {
        return adminService.getRevenueByRoom(year);
    }
    
    @GetMapping("/revenue/export-excel")
    public ResponseEntity<byte[]> exportRevenueExcel(@RequestParam(defaultValue = "2025") int year) {
        return adminService.exportRevenueExcel(year);
    }
}
