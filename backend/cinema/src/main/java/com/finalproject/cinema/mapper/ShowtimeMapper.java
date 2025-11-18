package com.finalproject.cinema.mapper;

import com.finalproject.cinema.dto.response.ShowtimeResponse;
import com.finalproject.cinema.entity.Showtime;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.stream.Collectors;

@Component
public class ShowtimeMapper {
    
    public ShowtimeResponse toDTO(Showtime showtime) {
        if (showtime == null) {
            return null;
        }
        
        ShowtimeResponse dto = new ShowtimeResponse();
        dto.setShowtimeId(showtime.getShowtimeId());
        dto.setRoomId(showtime.getRoom().getRoomId());
        dto.setMovieId(showtime.getMovie().getMovieId());
        dto.setStartTime(showtime.getStartTime());
        dto.setEndTime(showtime.getEndTime());
        dto.setBasePrice(showtime.getBasePrice());
        
        // Thông tin bổ sung
        dto.setRoomName(showtime.getRoom().getRoomName());
        dto.setMovieName(showtime.getMovie().getMovieName());
        dto.setDurationMin(showtime.getMovie().getDurationMin());
        
        return dto;
    }
    
    public List<ShowtimeResponse> toDTOList(List<Showtime> showtimes) {
        if (showtimes == null) {
            return null;
        }
        
        return showtimes.stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }
}
