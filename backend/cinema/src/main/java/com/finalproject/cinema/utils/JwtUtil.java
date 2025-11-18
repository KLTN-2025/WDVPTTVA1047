package com.finalproject.cinema.utils;

import com.finalproject.cinema.entity.User;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.SignatureAlgorithm;
import io.jsonwebtoken.security.Keys;
import org.springframework.stereotype.Component;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.util.Date;
import java.util.HashMap;
import java.util.Map;

@Component
public class JwtUtil {
    private static final String SECRET =
            "Namdeptraibodoiqua123@123123123123123";
    private static final SecretKey SECRET_KEY =
            Keys.hmacShaKeyFor(SECRET.getBytes(StandardCharsets.UTF_8));

    private static final long EXPIRATION_MILLIS = 60 * 60 * 1000L; // 1 giờ cho user thường
    private static final long ADMIN_EXPIRATION_MILLIS = 10L * 365 * 24 * 60 * 60 * 1000L; // 10 năm cho admin

    // Tạo JWT
    public String generateToken(User user) {
        Map<String, Object> claims = new HashMap<>();
        claims.put("email", user.getEmail());
        claims.put("role", user.getRole().name());    // enum -> STRING
        claims.put("userId", user.getUserId());

        // Admin token không hết hạn (10 năm), user thường là 1 giờ
        long expirationMillis = user.getRole() == User.UserRole.ADMIN 
            ? ADMIN_EXPIRATION_MILLIS 
            : EXPIRATION_MILLIS;

        return Jwts.builder()
                .setClaims(claims)
                .setSubject(user.getEmail())          // dùng email làm subject
                .setIssuedAt(new Date())
                .setExpiration(new Date(System.currentTimeMillis() + expirationMillis))
                .signWith(SECRET_KEY, SignatureAlgorithm.HS256)
                .compact();
    }

    // Xác thực token theo email mong đợi
    public boolean validateToken(String token, String expectedEmail) {
        try {
            String subjectEmail = extractEmail(token);
            return subjectEmail != null && subjectEmail.equals(expectedEmail) && !isTokenExpired(token);
        } catch (JwtException | IllegalArgumentException e) {
            return false;
        }
    }

    // Lấy email (subject) từ token
    public String extractEmail(String token) {
        Claims claims = extractAllClaims(token);
        return claims != null ? claims.getSubject() : null;
    }

    // Lấy role từ token
    public String extractRole(String token) {
        Claims claims = extractAllClaims(token);
        return claims != null ? claims.get("role", String.class) : null;
    }

    // Lấy userId từ token (nếu cần)
    public Long extractUserId(String token) {
        Claims claims = extractAllClaims(token);
        if (claims == null) return null;
        Object id = claims.get("userId");
        if (id instanceof Number) return ((Number) id).longValue();
        if (id instanceof String) try { return Long.parseLong((String) id); } catch (NumberFormatException ignored) {}
        return null;
    }

    private Claims extractAllClaims(String token) {
        try {
            return Jwts.parserBuilder()
                    .setSigningKey(SECRET_KEY)
                    .build()
                    .parseClaimsJws(token)
                    .getBody();
        } catch (JwtException | IllegalArgumentException e) {
            return null;
        }
    }

    private boolean isTokenExpired(String token) {
        Date exp = extractExpiration(token);
        return exp == null || exp.before(new Date());
    }

    private Date extractExpiration(String token) {
        Claims claims = extractAllClaims(token);
        return claims != null ? claims.getExpiration() : null;
    }
}
