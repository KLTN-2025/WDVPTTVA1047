package com.finalproject.cinema.repository;

import com.finalproject.cinema.entity.ShowtimeSeat;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ShowtimeSeatRepository extends JpaRepository<ShowtimeSeat, Long> {
    List<ShowtimeSeat> findByShowtimeShowtimeId(Long showtimeId);
    List<ShowtimeSeat> findBySeatSeatId(Long seatId);
    
    @Query("SELECT ss FROM ShowtimeSeat ss WHERE ss.showtime.showtimeId = :showtimeId AND ss.status = :status")
    List<ShowtimeSeat> findByShowtimeAndStatus(@Param("showtimeId") Long showtimeId, @Param("status") ShowtimeSeat.SeatStatus status);
    
    // Lấy ghế theo danh sách showtimeSeatId
    List<ShowtimeSeat> findByShowtimeSeatIdIn(List<Long> showtimeSeatIds);
    
    // Lấy ghế theo suất chiếu và seat ID cụ thể
    ShowtimeSeat findByShowtimeShowtimeIdAndSeatSeatId(Long showtimeId, Long seatId);
}
