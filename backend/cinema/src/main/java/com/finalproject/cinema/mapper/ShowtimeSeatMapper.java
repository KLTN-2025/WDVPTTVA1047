package com.finalproject.cinema.mapper;

import com.finalproject.cinema.dto.response.ShowtimeSeatResponse;
import com.finalproject.cinema.entity.ShowtimeSeat;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.stream.Collectors;

@Component
public class ShowtimeSeatMapper {
    
    public ShowtimeSeatResponse toDTO(ShowtimeSeat showtimeSeat) {
        if (showtimeSeat == null) {
            return null;
        }
        
        ShowtimeSeatResponse dto = new ShowtimeSeatResponse();
        dto.setShowtimeId(showtimeSeat.getShowtime().getShowtimeId());
        dto.setSeatId(showtimeSeat.getSeat().getSeatId());
        dto.setStatus(showtimeSeat.getStatus());
        dto.setPrice(showtimeSeat.getPrice());
        
        // Thông tin từ Seat
        if (showtimeSeat.getSeat() != null) {
            dto.setRoomId(showtimeSeat.getSeat().getRoom().getRoomId());
            dto.setRowIndex(showtimeSeat.getSeat().getRowIndex());
            dto.setColIndex(showtimeSeat.getSeat().getColIndex());
            
            if (showtimeSeat.getSeat().getSeatType() != null) {
                dto.setSeatType(showtimeSeat.getSeat().getSeatType().getName());
                dto.setPriceModifier(showtimeSeat.getSeat().getSeatType().getPriceModifier());
            }
            
            // Tạo seat code từ row và col index
            dto.setSeatCode(generateSeatCode(showtimeSeat.getSeat().getRowIndex(), 
                                           showtimeSeat.getSeat().getColIndex()));
        }
        
        // Thông tin từ Showtime
        if (showtimeSeat.getShowtime() != null) {
            if (showtimeSeat.getShowtime().getMovie() != null) {
                dto.setMovieName(showtimeSeat.getShowtime().getMovie().getMovieName());
            }
            if (showtimeSeat.getShowtime().getRoom() != null) {
                dto.setRoomName(showtimeSeat.getShowtime().getRoom().getRoomName());
            }
        }
        
        return dto;
    }
    
    public List<ShowtimeSeatResponse> toDTOList(List<ShowtimeSeat> showtimeSeats) {
        if (showtimeSeats == null) {
            return null;
        }
        
        return showtimeSeats.stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }
    
    private String generateSeatCode(Integer rowIndex, Integer colIndex) {
        if (rowIndex == null || colIndex == null) {
            return null;
        }
        
        // Convert row index to letter (0=A, 1=B, etc.)
        char rowChar = (char) ('A' + rowIndex);
        return rowChar + String.valueOf(colIndex + 1);
    }
}
