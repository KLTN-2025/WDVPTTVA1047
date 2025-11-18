package com.finalproject.cinema.repository;

import com.finalproject.cinema.entity.Showtime;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface ShowtimeRepository extends JpaRepository<Showtime, Long> {
    List<Showtime> findByMovieMovieId(Long movieId);
    List<Showtime> findByRoomRoomId(Long roomId);
    
    // Lấy suất chiếu theo phim và thời gian tương lai
    List<Showtime> findByMovieMovieIdAndStartTimeAfter(Long movieId, LocalDateTime startTime);
    
    // Lấy suất chiếu theo phòng và thời gian tương lai
    List<Showtime> findByRoomRoomIdAndStartTimeAfter(Long roomId, LocalDateTime startTime);
    
    @Query("SELECT s FROM Showtime s WHERE s.startTime >= :startDate AND s.startTime <= :endDate")
    List<Showtime> findByDateRange(@Param("startDate") LocalDateTime startDate, @Param("endDate") LocalDateTime endDate);

    // Kiểm tra chồng lấn trong cùng phòng: (startA < endB) AND (endA > startB)
    @Query("SELECT COUNT(s) > 0 FROM Showtime s WHERE s.room.roomId = :roomId AND s.startTime < :endTime AND (s.endTime IS NULL OR s.endTime > :startTime)")
    boolean existsOverlappingShowtime(@Param("roomId") Long roomId,
                                      @Param("startTime") LocalDateTime startTime,
                                      @Param("endTime") LocalDateTime endTime);
    
    // Fetch all showtimes with room and movie (eager loading to avoid proxy issues)
    @Query("SELECT DISTINCT s FROM Showtime s LEFT JOIN FETCH s.room LEFT JOIN FETCH s.movie")
    List<Showtime> findAllWithRelations();
}
