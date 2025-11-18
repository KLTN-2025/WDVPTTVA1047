package com.finalproject.cinema.repository;

import com.finalproject.cinema.entity.Booking;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface BookingRepository extends JpaRepository<Booking, Long> {
    List<Booking> findByUserUserId(Long userId);
    
    // Lấy booking theo user và sắp xếp theo thời gian tạo mới nhất
    List<Booking> findByUserUserIdOrderByCreatedAtDesc(Long userId);

    List<Booking> findByCreatedAtBetweenAndStatus(LocalDateTime createdAtAfter, LocalDateTime createdAtBefore, Booking.BookingStatus status);
    List<Booking> findByStatus(Booking.BookingStatus status);
    List<Booking> findByCreatedAtBetween(LocalDateTime startDate, LocalDateTime endDate);

    // ===== Stats overview =====
    @Query("SELECT COALESCE(SUM(b.totalAmount), 0) FROM Booking b WHERE b.status = :status AND b.createdAt BETWEEN :start AND :end")
    java.math.BigDecimal sumRevenueByStatusAndDateRange(@Param("status") Booking.BookingStatus status,
                                                        @Param("start") LocalDateTime start,
                                                        @Param("end") LocalDateTime end);

    @Query("SELECT COUNT(bi) FROM BookingItem bi WHERE bi.booking.status = :status AND bi.booking.createdAt BETWEEN :start AND :end")
    long countTicketsByStatusAndDateRange(@Param("status") Booking.BookingStatus status,
                                          @Param("start") LocalDateTime start,
                                          @Param("end") LocalDateTime end);
    
    // Revenue by year and month
    @Query("SELECT COALESCE(SUM(b.totalAmount), 0) FROM Booking b WHERE b.status = :status AND b.createdAt >= :start AND b.createdAt < :end")
    java.math.BigDecimal sumRevenueByYearAndMonth(@Param("status") Booking.BookingStatus status,
                                                   @Param("start") LocalDateTime start,
                                                   @Param("end") LocalDateTime end);
    
    @Query("SELECT COUNT(bi) FROM BookingItem bi WHERE bi.booking.status = :status AND bi.booking.createdAt >= :start AND bi.booking.createdAt < :end")
    long countTicketsByYearAndMonth(@Param("status") Booking.BookingStatus status,
                                    @Param("start") LocalDateTime start,
                                    @Param("end") LocalDateTime end);
    
    // Revenue by date
    @Query("SELECT COALESCE(SUM(b.totalAmount), 0) FROM Booking b WHERE b.status = :status AND b.createdAt >= :start AND b.createdAt < :end")
    java.math.BigDecimal sumRevenueByDate(@Param("status") Booking.BookingStatus status,
                                          @Param("start") LocalDateTime start,
                                          @Param("end") LocalDateTime end);
    
    @Query("SELECT COUNT(bi) FROM BookingItem bi WHERE bi.booking.status = :status AND bi.booking.createdAt >= :start AND bi.booking.createdAt < :end")
    long countTicketsByDate(@Param("status") Booking.BookingStatus status,
                             @Param("start") LocalDateTime start,
                             @Param("end") LocalDateTime end);
    
    // Count distinct movies by year
    @Query("SELECT COUNT(DISTINCT bi.showtimeSeat.showtime.movie.movieId) FROM BookingItem bi WHERE bi.booking.status = :status AND bi.booking.createdAt >= :start AND bi.booking.createdAt < :end")
    long countDistinctMoviesByYear(@Param("status") Booking.BookingStatus status,
                                   @Param("start") LocalDateTime start,
                                   @Param("end") LocalDateTime end);
    
    // Count distinct movies by year and month
    @Query("SELECT COUNT(DISTINCT bi.showtimeSeat.showtime.movie.movieId) FROM BookingItem bi WHERE bi.booking.status = :status AND bi.booking.createdAt >= :start AND bi.booking.createdAt < :end")
    long countDistinctMoviesByYearAndMonth(@Param("status") Booking.BookingStatus status,
                                           @Param("start") LocalDateTime start,
                                           @Param("end") LocalDateTime end);
}
