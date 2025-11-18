package com.finalproject.cinema.mapper;

import com.finalproject.cinema.dto.request.RegisterForm;
import com.finalproject.cinema.entity.User;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class RegisterFormMapper {
    public User toEntity(RegisterForm form, PasswordEncoder passwordEncoder) {
        if (form == null) {
            return null;
        }

        User user = new User();
        user.setEmail(normalize(form.getEmail()));
        user.setPasswordHash(passwordEncoder.encode(form.getPassword()));
        user.setRole(User.UserRole.USER);
        user.setStatus(User.UserStatus.INACTIVE);
        // userId, fullName, phone, address, profileImage, createdAt, updatedAt sẽ được set tự động
        return user;
    }

    public String normalize(String s) {
        return s == null ? null : s.trim().toLowerCase();
    }

    public String trimSafe(String s) {
        return s == null ? null : s.trim();
    }

    public String trimOrNull(String s) {
        if (s == null) return null;
        String t = s.trim();
        return t.isEmpty() ? null : t;
    }

    public String trimOrEmpty(String s) {
        if (s == null) return "";
        return s.trim();
    }
}
