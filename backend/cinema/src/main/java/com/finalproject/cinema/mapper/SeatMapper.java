package com.finalproject.cinema.mapper;

import com.finalproject.cinema.dto.response.SeatResponse;
import com.finalproject.cinema.entity.Seat;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.stream.Collectors;

@Component
public class SeatMapper {
    
    public SeatResponse toDTO(Seat seat) {
        if (seat == null) {
            return null;
        }
        
        SeatResponse dto = new SeatResponse();
        dto.setSeatId(seat.getSeatId());
        dto.setRoomId(seat.getRoom().getRoomId());
        dto.setRowIndex(seat.getRowIndex());
        dto.setColIndex(seat.getColIndex());
        
        // Thông tin bổ sung
        if (seat.getSeatType() != null) {
            dto.setSeatType(seat.getSeatType().getName());
            dto.setPriceModifier(seat.getSeatType().getPriceModifier());
        }
        
        return dto;
    }
    
    public List<SeatResponse> toDTOList(List<Seat> seats) {
        if (seats == null) {
            return null;
        }
        
        return seats.stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }
}
