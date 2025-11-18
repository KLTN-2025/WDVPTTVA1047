package com.finalproject.cinema.service;

import com.finalproject.cinema.dto.request.ChangePasswordRequest;
import com.finalproject.cinema.dto.request.RegisterForm;
import com.finalproject.cinema.dto.request.ResetPasswordForm;
import com.finalproject.cinema.dto.response.ApiResponse;
import com.finalproject.cinema.entity.User;
import com.finalproject.cinema.mapper.RegisterFormMapper;
import com.finalproject.cinema.repository.UserRepository;
import com.finalproject.cinema.utils.JwtUtil;
import jakarta.transaction.Transactional;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import java.util.Map;
import java.util.Optional;
import java.util.Random;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JavaMailSender mailSender;
    private final JwtUtil jwtUtil;
    private final RegisterFormMapper registerFormMapper;

    

    private static class OtpEntry {
        final String code;
        final long expiresAtMs;
        OtpEntry(String code, long expiresAtMs) { this.code = code; this.expiresAtMs = expiresAtMs; }
    }
    private final Map<String, OtpEntry> otpStore = new ConcurrentHashMap<>();
    private static final long OTP_TTL_MS = 5 * 60 * 1000; // 5 phút

    public AuthService(UserRepository userRepository,
                       RegisterFormMapper registerFormMapper,
                       PasswordEncoder passwordEncoder,
                       JavaMailSender mailSender,
                       JwtUtil jwtUtil) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.mailSender = mailSender;
        this.jwtUtil = jwtUtil;
        this.registerFormMapper = registerFormMapper;
    }
    // ============= REGISTER =============
    public ResponseEntity<ApiResponse> register(RegisterForm form) {
        if (form == null || form.getEmail() == null || form.getPassword() == null) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(new ApiResponse("Email and password are required", null));
        }
        String email = normalize(form.getEmail());
        if (!isValidEmail(email)) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(new ApiResponse("Invalid email format", null));
        }
        if (userRepository.existsByEmail(email)) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(new ApiResponse("Email is already in use", null));
        }
        form.setEmail(email);
        User entity = registerFormMapper.toEntity(form, passwordEncoder);
        User saved = userRepository.save(entity);

        issueAndSendOtp(saved.getEmail());

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(new ApiResponse("Registration successful. OTP has been sent to your email.", saved.getEmail()));
    }

    // =============== LOGIN ===============
    public ResponseEntity<ApiResponse> login(String email, String rawPassword) {
        String normEmail = normalize(email);
        Optional<User> opt = userRepository.findByEmail(normEmail);
        if (!opt.isPresent()) {
            // bạn yêu cầu NOT_FOUND, mình giữ nguyên; (thực tế nên dùng 401)
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(new ApiResponse("Incorrect email or password", null));
        }
        User user = opt.get();

        if (user.getStatus() != User.UserStatus.ACTIVE) {
            String message = user.getStatus() == User.UserStatus.LOCKED 
                ? "Tài khoản của bạn đã bị khóa. Vui lòng liên hệ quản trị viên." 
                : user.getStatus() == User.UserStatus.INACTIVE
                ? "Tài khoản chưa được kích hoạt. Vui lòng xác thực email trước."
                : "Tài khoản không hoạt động. Vui lòng liên hệ quản trị viên.";
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(new ApiResponse(message, null));
        }
        if (!passwordEncoder.matches(rawPassword, user.getPasswordHash())) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(new ApiResponse("Incorrect email or password", null));
        }

        String token = jwtUtil.generateToken(user);
        return ResponseEntity.ok(new ApiResponse("Login successful", token));
    }

    // ============ VERIFY OTP ============
    public ResponseEntity<ApiResponse> verifyOtp(String email, String otp) {
        String normEmail = normalize(email);
        Optional<User> opt = userRepository.findByEmail(normEmail);
        if (!opt.isPresent()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(new ApiResponse("User not found with this email", null));
        }
        User user = opt.get();

        OtpEntry entry = otpStore.get(normEmail);
        long now = System.currentTimeMillis();
        if (entry == null || !entry.code.equals(otp) || entry.expiresAtMs < now) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(new ApiResponse("Invalid or expired OTP", null));
        }

        otpStore.remove(normEmail);
        user.setStatus(User.UserStatus.ACTIVE);
        userRepository.save(user);

        return ResponseEntity.ok(new ApiResponse("Verification successful. Account has been activated.", normEmail));
    }

    // ============ RESEND OTP ============
    public ResponseEntity<ApiResponse> resendOtp(String email) {
        String normEmail = normalize(email);
        Optional<User> opt = userRepository.findByEmail(normEmail);
        if (!opt.isPresent()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(new ApiResponse("User not found with this email", null));
        }
        User user = opt.get();
        if (user.getStatus() == User.UserStatus.ACTIVE) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(new ApiResponse("Account already activated", null));
        }

        issueAndSendOtp(normEmail);
        return ResponseEntity.ok(new ApiResponse("OTP has been resent to your email", normEmail));
    }

    // ------------- Helpers -------------
    private void issueAndSendOtp(String email) {
        String otp = String.format("%06d", new Random().nextInt(1_000_000));
        long expires = System.currentTimeMillis() + OTP_TTL_MS;
        otpStore.put(email, new OtpEntry(otp, expires));

        SimpleMailMessage message = new SimpleMailMessage();
        message.setTo(email);
        message.setSubject("CINEMA HAY Account Verification");
        message.setText("Your OTP code is: " + otp + " (valid for 5 minutes)");
        mailSender.send(message);
    }

    private String normalize(String s) { return s == null ? null : s.trim().toLowerCase(); }
    private boolean isValidEmail(String email) {
        return email != null && email.matches("^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}$");
    }

    // ============ FORGOT PASSWORD ============
    public ResponseEntity<ApiResponse> forgotPassword(String email) {
        String normEmail = normalize(email);
        Optional<User> userOptional = userRepository.findByEmail(normEmail);

        if (!userOptional.isPresent()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(new ApiResponse("Email not found in the system", null));
        }

        issueAndSendOtp(normEmail);
        return ResponseEntity.ok(new ApiResponse("OTP has been sent to your email", normEmail));
    }

    // ============ RESET PASSWORD ============
    public ResponseEntity<ApiResponse> resetPassword(ResetPasswordForm resetForm) {
        String normEmail = normalize(resetForm.getEmail());
        Optional<User> userOptional = userRepository.findByEmail(normEmail);

        if (!userOptional.isPresent()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(new ApiResponse("Email not found in the system", null));
        }
        OtpEntry entry = otpStore.get(normEmail);
        long now = System.currentTimeMillis();

        if (entry == null || !entry.code.equals(resetForm.getOtp())) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(new ApiResponse("Incorrect OTP", null));
        }

        if (entry.expiresAtMs < now) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(new ApiResponse("OTP has expired. Please request a new OTP.", null));
        }
        User user = userOptional.get();
        user.setPasswordHash(passwordEncoder.encode(resetForm.getNewPassword()));
        userRepository.save(user);
        otpStore.remove(normEmail);
        return ResponseEntity.ok(new ApiResponse("Password reset successful", null));
    }
    // ============ CHANGE PASSWORD ============
    @Transactional
    public ResponseEntity<ApiResponse> changePassword(Long userId, ChangePasswordRequest request) {
        try {
            // Validate request
            if (request == null) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                        .body(new ApiResponse("Yêu cầu không hợp lệ", null));
            }

            // Validate password confirmation
            if (!request.getNewPassword().equals(request.getConfirmPassword())) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                        .body(new ApiResponse("Mật khẩu mới và xác nhận mật khẩu không khớp", null));
            }

            // Find user
            Optional<User> userOpt = userRepository.findById(userId);
            if (!userOpt.isPresent()) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(new ApiResponse("Không tìm thấy người dùng", null));
            }

            User user = userOpt.get();

            // Validate old password
            if (!passwordEncoder.matches(request.getOldPassword(), user.getPasswordHash())) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                        .body(new ApiResponse("Mật khẩu cũ không đúng", null));
            }

            // Check if new password is different from old password
            if (passwordEncoder.matches(request.getNewPassword(), user.getPasswordHash())) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                        .body(new ApiResponse("Mật khẩu mới phải khác mật khẩu cũ", null));
            }

            // Update password
            user.setPasswordHash(passwordEncoder.encode(request.getNewPassword()));
            userRepository.save(user);

            return ResponseEntity.ok(new ApiResponse("Đổi mật khẩu thành công", null));

        } catch (Exception e) {
            System.err.println("Error in changePassword: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(new ApiResponse("Lỗi khi đổi mật khẩu: " + e.getMessage(), null));
        }
    }

    // ============ LOGOUT ============
    public ResponseEntity<ApiResponse> logout(String token) {


        SecurityContextHolder.clearContext();
        return ResponseEntity.ok(new ApiResponse("User successfully logged out.", token));// Xóa Authentication context
    }



}



