package com.finalproject.cinema.service;

import com.finalproject.cinema.dto.request.UpdateProfileRequest;
import com.finalproject.cinema.dto.response.ApiResponse;
import com.finalproject.cinema.dto.response.UserResponse;
import com.finalproject.cinema.entity.User;
import com.finalproject.cinema.mapper.UserMapper;
import com.finalproject.cinema.repository.UserRepository;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Optional;

@Service
@Slf4j
public class UserService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private UserMapper userMapper;

    public ResponseEntity<ApiResponse> getUserProfile(Long userId) {
        try {
            Optional<User> userOpt = userRepository.findById(userId);
            if (!userOpt.isPresent()) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(new ApiResponse("Không tìm thấy người dùng", null));
            }

            User user = userOpt.get();
            UserResponse userResponse = userMapper.toDTO(user);
            return ResponseEntity.ok(new ApiResponse("Lấy thông tin người dùng thành công", userResponse));
            
        } catch (Exception e) {
            log.error("Error getting user profile: ", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(new ApiResponse("Lỗi khi lấy thông tin người dùng: " + e.getMessage(), null));
        }
    }

    @Transactional
    public ResponseEntity<ApiResponse> updateUserProfile(Long userId, UpdateProfileRequest request) {
        try {
            Optional<User> userOpt = userRepository.findById(userId);
            if (!userOpt.isPresent()) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(new ApiResponse("Không tìm thấy người dùng", null));
            }

            User user = userOpt.get();
            
            // Update các trường
            user.setFullName(request.getFullName());
            if (request.getPhone() != null) {
                user.setPhone(request.getPhone());
            }
            if (request.getAddress() != null) {
                user.setAddress(request.getAddress());
            }
            if (request.getProfileImage() != null) {
                user.setProfileImage(request.getProfileImage());
            }
            
            User savedUser = userRepository.save(user);
            UserResponse userResponse = userMapper.toDTO(savedUser);
            
            return ResponseEntity.ok(new ApiResponse("Cập nhật thông tin thành công", userResponse));
            
        } catch (Exception e) {
            log.error("Error updating user profile: ", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(new ApiResponse("Lỗi khi cập nhật thông tin: " + e.getMessage(), null));
        }
    }
}








