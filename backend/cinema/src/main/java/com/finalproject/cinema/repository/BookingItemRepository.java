package com.finalproject.cinema.repository;

import com.finalproject.cinema.entity.BookingItem;
import com.finalproject.cinema.entity.Booking;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface BookingItemRepository extends JpaRepository<BookingItem, Long> {
    List<BookingItem> findByBookingBookingId(Long bookingId);
    
    // Tìm BookingItem theo seatId thông qua showtimeSeat
    List<BookingItem> findByShowtimeSeatSeatSeatId(Long seatId);
    
    // Tìm BookingItem theo showtimeSeatId
    List<BookingItem> findByShowtimeSeatShowtimeSeatId(Long showtimeSeatId);

    // ===== Stats queries =====
    @Query("SELECT COUNT(bi) FROM BookingItem bi WHERE bi.booking.status = :status AND bi.showtimeSeat.showtime.movie.movieId = :movieId")
    long countByMovieAndStatus(@Param("movieId") Long movieId, @Param("status") Booking.BookingStatus status);

    @Query("SELECT COALESCE(SUM(bi.price), 0) FROM BookingItem bi WHERE bi.booking.status = :status AND bi.showtimeSeat.showtime.movie.movieId = :movieId")
    java.math.BigDecimal sumRevenueByMovieAndStatus(@Param("movieId") Long movieId, @Param("status") Booking.BookingStatus status);
    
    // Top movies by revenue
    @Query("SELECT bi.showtimeSeat.showtime.movie.movieId, bi.showtimeSeat.showtime.movie.movieName, " +
           "COALESCE(SUM(bi.price), 0) as revenue, COUNT(bi) as tickets " +
           "FROM BookingItem bi " +
           "WHERE bi.booking.status = :status AND bi.booking.createdAt >= :start AND bi.booking.createdAt < :end " +
           "GROUP BY bi.showtimeSeat.showtime.movie.movieId, bi.showtimeSeat.showtime.movie.movieName " +
           "ORDER BY revenue DESC")
    List<Object[]> findTopMoviesByRevenue(@Param("status") Booking.BookingStatus status,
                                           @Param("start") java.time.LocalDateTime start,
                                           @Param("end") java.time.LocalDateTime end);
    
    // Revenue by room
    @Query("SELECT bi.showtimeSeat.showtime.room.roomId, bi.showtimeSeat.showtime.room.roomName, " +
           "COALESCE(SUM(bi.price), 0) as revenue, COUNT(bi) as tickets " +
           "FROM BookingItem bi " +
           "WHERE bi.booking.status = :status AND bi.booking.createdAt >= :start AND bi.booking.createdAt < :end " +
           "GROUP BY bi.showtimeSeat.showtime.room.roomId, bi.showtimeSeat.showtime.room.roomName " +
           "ORDER BY revenue DESC")
    List<Object[]> findRevenueByRoom(@Param("status") Booking.BookingStatus status,
                                      @Param("start") java.time.LocalDateTime start,
                                      @Param("end") java.time.LocalDateTime end);
}
