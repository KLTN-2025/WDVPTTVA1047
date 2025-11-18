package com.finalproject.cinema.filter;

import com.finalproject.cinema.entity.User;
import com.finalproject.cinema.repository.UserRepository;
import com.finalproject.cinema.utils.JwtUtil;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.Arrays;
import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

@Component
public class JwtAuthenticationFilter extends OncePerRequestFilter {
    private final JwtUtil jwtUtil;
    private final UserRepository userRepository;

    public JwtAuthenticationFilter(JwtUtil jwtUtil, UserRepository userRepository) {
        this.jwtUtil = jwtUtil;
        this.userRepository = userRepository;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request,
                                    HttpServletResponse response,
                                    FilterChain filterChain)
            throws ServletException, IOException {

        String header = request.getHeader("Authorization");
        if (header != null && header.startsWith("Bearer ")) {
            String token = header.substring(7);

            String email = jwtUtil.extractEmail(token);
            String role = jwtUtil.extractRole(token);
            Long userId = jwtUtil.extractUserId(token);

            if (email != null && SecurityContextHolder.getContext().getAuthentication() == null
                    && jwtUtil.validateToken(token, email)) {

                // Kiểm tra status của user từ database - nếu không phải ACTIVE thì không cho phép truy cập
                Optional<User> userOpt = userRepository.findByEmail(email);
                if (userOpt.isPresent()) {
                    User user = userOpt.get();
                    if (user.getStatus() != User.UserStatus.ACTIVE) {
                        // User bị block hoặc inactive - trả về 403 và không set authentication
                        response.setStatus(HttpServletResponse.SC_FORBIDDEN);
                        response.setContentType("application/json;charset=UTF-8");
                        String message = user.getStatus() == User.UserStatus.LOCKED 
                            ? "Tài khoản của bạn đã bị khóa. Vui lòng liên hệ quản trị viên." 
                            : "Tài khoản của bạn không hoạt động. Vui lòng liên hệ quản trị viên.";
                        response.getWriter().write("{\"message\":\"" + message + "\"}");
                        return; // Dừng filter chain, không cho truy cập
                    }
                }

                var authorities = Arrays.asList(
                        new org.springframework.security.core.authority.SimpleGrantedAuthority("ROLE_" + role));

                // Tạo custom principal object chứa cả email và userId
                Map<String, Object> principalData = new HashMap<>();
                principalData.put("email", email);
                principalData.put("userId", userId);
                principalData.put("role", role);

                var auth = new org.springframework.security.authentication.UsernamePasswordAuthenticationToken(
                        principalData, null, authorities);

                auth.setDetails(new org.springframework.security.web.authentication.WebAuthenticationDetailsSource()
                        .buildDetails(request));

                SecurityContextHolder.getContext().setAuthentication(auth);
            }
        }
        filterChain.doFilter(request, response);
    }
}
