package com.finalproject.cinema.controller;

import com.finalproject.cinema.dto.request.UpdateProfileRequest;
import com.finalproject.cinema.dto.response.ApiResponse;
import com.finalproject.cinema.service.UserService;
import com.finalproject.cinema.utils.SecurityUtil;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/users")
public class UserController {

    @Autowired
    private UserService userService;

    @GetMapping("/profile")
    public ResponseEntity<ApiResponse> getUserProfile() {
        try {
            Long userId = SecurityUtil.getCurrentUserId();
            if (userId == null) {
                return ResponseEntity.status(401)
                        .body(new ApiResponse("User not authenticated", null));
            }
            return userService.getUserProfile(userId);
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(new ApiResponse("Error getting user profile: " + e.getMessage(), null));
        }
    }

    @PutMapping("/profile")
    public ResponseEntity<ApiResponse> updateUserProfile(@Valid @RequestBody UpdateProfileRequest request) {
        try {
            Long userId = SecurityUtil.getCurrentUserId();
            if (userId == null) {
                return ResponseEntity.status(401)
                        .body(new ApiResponse("User not authenticated", null));
            }
            return userService.updateUserProfile(userId, request);
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(new ApiResponse("Error updating user profile: " + e.getMessage(), null));
        }
    }
}








