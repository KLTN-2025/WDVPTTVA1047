package com.finalproject.cinema.mapper;

import com.finalproject.cinema.dto.response.TypeResponse;
import com.finalproject.cinema.entity.Type;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.stream.Collectors;

@Component
public class TypeMapper {
    
    public TypeResponse toDTO(Type type) {
        if (type == null) {
            return null;
        }
        
        TypeResponse dto = new TypeResponse();
        dto.setTypeId(type.getTypeId());
        dto.setName(type.getName());
        
        return dto;
    }
    
    public List<TypeResponse> toDTOList(List<Type> types) {
        if (types == null) {
            return null;
        }
        
        return types.stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }
}
