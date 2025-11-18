package com.finalproject.cinema.mapper;

import com.finalproject.cinema.dto.response.RoomResponse;
import com.finalproject.cinema.entity.Room;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.stream.Collectors;

@Component
public class RoomMapper {
    
    public RoomResponse toDTO(Room room) {
        if (room == null) {
            return null;
        }
        
        RoomResponse dto = new RoomResponse();
        dto.setRoomId(room.getRoomId());
        dto.setRoomName(room.getRoomName());
        
        return dto;
    }
    
    public List<RoomResponse> toDTOList(List<Room> rooms) {
        if (rooms == null) {
            return null;
        }
        
        return rooms.stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }
}
