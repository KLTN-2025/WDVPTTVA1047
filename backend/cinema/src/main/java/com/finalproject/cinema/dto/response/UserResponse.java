package com.finalproject.cinema.dto.response;

import com.finalproject.cinema.entity.User;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class UserResponse {
    private Long userId;
    private String email;
    private String fullName;
    private String phone;
    private String address;
    private User.UserRole role;
    private User.UserStatus status;
    private String profileImage;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
