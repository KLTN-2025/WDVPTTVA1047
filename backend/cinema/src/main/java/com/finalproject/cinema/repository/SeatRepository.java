package com.finalproject.cinema.repository;

import com.finalproject.cinema.entity.Seat;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface SeatRepository extends JpaRepository<Seat, Long> {
    List<Seat> findByRoomRoomId(Long roomId);
    
    // Sắp xếp ghế theo row và col để hiển thị ma trận
    List<Seat> findByRoomRoomIdOrderByRowIndexAscColIndexAsc(Long roomId);
    
    // Lấy ghế theo danh sách ID và room
    List<Seat> findBySeatIdInAndRoomRoomId(List<Long> seatIds, Long roomId);
    
    // Lấy ghế theo danh sách ID
    List<Seat> findBySeatIdIn(List<Long> seatIds);
    
    // Tìm ghế bên cạnh (cho ghế đôi)
    Seat findByRoomRoomIdAndRowIndexAndColIndex(Long roomId, Integer rowIndex, Integer colIndex);
}
