package com.finalproject.cinema.mapper;

import com.finalproject.cinema.dto.response.SeatTypeResponse;
import com.finalproject.cinema.entity.SeatType;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.stream.Collectors;

@Component
public class SeatTypeMapper {
    
    public SeatTypeResponse toDTO(SeatType seatType) {
        if (seatType == null) {
            return null;
        }
        
        SeatTypeResponse dto = new SeatTypeResponse();
        dto.setSeatTypeId(seatType.getSeatTypeId());
        dto.setCode(seatType.getCode());
        dto.setName(seatType.getName());
        dto.setPriceModifier(seatType.getPriceModifier());
        
        return dto;
    }
    
    public List<SeatTypeResponse> toDTOList(List<SeatType> seatTypes) {
        if (seatTypes == null) {
            return null;
        }
        
        return seatTypes.stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }
}
