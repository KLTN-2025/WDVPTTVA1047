package com.finalproject.cinema.mapper;

import com.finalproject.cinema.dto.response.UserResponse;
import com.finalproject.cinema.dto.request.UserRequest;
import com.finalproject.cinema.entity.User;
import org.springframework.stereotype.Component;

@Component
public class UserMapper {
    
    public UserResponse toDTO(User user) {
        if (user == null) {
            return null;
        }
        
        UserResponse dto = new UserResponse();
        dto.setUserId(user.getUserId());
        dto.setEmail(user.getEmail());
        dto.setFullName(user.getFullName());
        dto.setPhone(user.getPhone());
        dto.setAddress(user.getAddress());
        dto.setRole(user.getRole());
        dto.setStatus(user.getStatus());
        dto.setProfileImage(user.getProfileImage());
        dto.setCreatedAt(user.getCreatedAt());
        dto.setUpdatedAt(user.getUpdatedAt());
        
        return dto;
    }
    
    public User toEntity(UserRequest requestDTO) {
        if (requestDTO == null) {
            return null;
        }
        
        User user = new User();
        user.setEmail(requestDTO.getEmail());
        user.setFullName(requestDTO.getFullName());
        user.setPhone(requestDTO.getPhone());
        user.setAddress(requestDTO.getAddress());
        user.setRole(User.UserRole.USER); // Mặc định là USER
        user.setStatus(User.UserStatus.ACTIVE); // Mặc định là ACTIVE
        
        return user;
    }
    
    public void updateEntityFromDTO(User user, UserRequest requestDTO) {
        if (user == null || requestDTO == null) {
            return;
        }
        
        user.setFullName(requestDTO.getFullName());
        user.setPhone(requestDTO.getPhone());
        user.setAddress(requestDTO.getAddress());
    }
}
