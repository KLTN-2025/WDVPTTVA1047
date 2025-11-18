package com.finalproject.cinema.controller;

import com.finalproject.cinema.dto.request.ChangePasswordRequest;
import com.finalproject.cinema.dto.request.LoginRequest;
import com.finalproject.cinema.dto.request.RegisterForm;
import com.finalproject.cinema.dto.request.ResetPasswordForm;
import com.finalproject.cinema.dto.response.ApiResponse;
import com.finalproject.cinema.repository.UserRepository;
import com.finalproject.cinema.service.AuthService;
import com.finalproject.cinema.utils.SecurityUtil;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    @Autowired
    private AuthService authService;

    @Autowired
    private UserRepository userRepository;

    // ============= REGISTER =============
    @PostMapping("/register")
    public ResponseEntity<ApiResponse> register(@Valid @RequestBody RegisterForm registerForm) {
        return authService.register(registerForm);
    }

    // ============= LOGIN =============
    @PostMapping("/login")
    public ResponseEntity<ApiResponse> login(@Valid @RequestBody LoginRequest loginRequest) {
        return authService.login(loginRequest.getEmail(), loginRequest.getPassword());
    }

    // ============= VERIFY OTP =============
    @PostMapping("/verify-otp")
    public ResponseEntity<ApiResponse> verifyOtp(@RequestParam String email, @RequestParam String otp) {
        if (email == null || otp == null) {
            return ResponseEntity.badRequest()
                    .body(new ApiResponse("Email and OTP are required", null));
        }
        
        return authService.verifyOtp(email, otp);
    }

    // ============= RESEND OTP =============
    @PostMapping("/resend-otp")
    public ResponseEntity<ApiResponse> resendOtp(@RequestParam String email) {
        if (email == null || email.trim().isEmpty()) {
            return ResponseEntity.badRequest()
                    .body(new ApiResponse("Email is required", null));
        }
        
        return authService.resendOtp(email);
    }

    // ============= FORGOT PASSWORD =============
    @PostMapping("/forgot-password")
    public ResponseEntity<ApiResponse> forgotPassword(@RequestParam String email) {
        if (email == null || email.trim().isEmpty()) {
            return ResponseEntity.badRequest()
                    .body(new ApiResponse("Email is required", null));
        }
        
        return authService.forgotPassword(email);
    }

    // ============= RESET PASSWORD =============
    @PostMapping("/reset-password")
    public ResponseEntity<ApiResponse> resetPassword(@Valid @RequestBody ResetPasswordForm resetPasswordForm) {
        return authService.resetPassword(resetPasswordForm);
    }

    // ============= CHANGE PASSWORD =============
    @PostMapping("/change-password")
    public ResponseEntity<ApiResponse> changePassword(@Valid @RequestBody ChangePasswordRequest changePasswordRequest) {
        try {
            // Lấy userId từ SecurityContext
            Long userId = SecurityUtil.getCurrentUserId();
            
            if (userId == null) {
                return ResponseEntity.status(401)
                        .body(new ApiResponse("User not authenticated", null));
            }
            
            return authService.changePassword(userId, changePasswordRequest);
            
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(new ApiResponse("Error changing password: " + e.getMessage(), null));
        }
    }

    // ============= LOGOUT =============
    @PostMapping("/logout")
    public ResponseEntity<ApiResponse> logout(@RequestHeader(value = "Authorization", required = false) String token) {
        // Lấy token từ header Authorization
        String actualToken = null;
        if (token != null && token.startsWith("Bearer ")) {
            actualToken = token.substring(7);
        }
        
        return authService.logout(actualToken);
    }

    // ============= GET CURRENT USER INFO =============
    @GetMapping("/me")
    public ResponseEntity<ApiResponse> getCurrentUser() {
        try {
            Long userId = SecurityUtil.getCurrentUserId();
            String email = SecurityUtil.getCurrentUserEmail();
            String role = SecurityUtil.getCurrentUserRole();
            
            if (userId == null || email == null) {
                return ResponseEntity.status(401)
                        .body(new ApiResponse("User not authenticated", null));
            }
            
            // Lấy full user info từ repository
            Optional<com.finalproject.cinema.entity.User> userOpt = userRepository.findByEmail(email);
            if (!userOpt.isPresent()) {
                return ResponseEntity.status(404)
                        .body(new ApiResponse("User not found", null));
            }
            
            com.finalproject.cinema.entity.User user = userOpt.get();
            Map<String, Object> userInfo = new java.util.HashMap<>();
            userInfo.put("userId", user.getUserId());
            userInfo.put("email", user.getEmail());
            userInfo.put("fullName", user.getFullName());
            userInfo.put("phone", user.getPhone());
            userInfo.put("address", user.getAddress());
            userInfo.put("role", user.getRole() != null ? user.getRole().name() : "USER");
            userInfo.put("status", user.getStatus() != null ? user.getStatus().name() : "INACTIVE");
            userInfo.put("profileImage", user.getProfileImage());
            
            return ResponseEntity.ok(new ApiResponse("User information retrieved successfully", userInfo));
            
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(new ApiResponse("Error retrieving user information: " + e.getMessage(), null));
        }
    }
}
