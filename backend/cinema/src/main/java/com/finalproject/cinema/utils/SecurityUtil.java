package com.finalproject.cinema.utils;

import lombok.extern.slf4j.Slf4j;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;

import java.util.Map;

@Component
@Slf4j
public class SecurityUtil {
    /**
     * Lấy userId của user đang đăng nhập từ JWT token
     * Data được set bởi JwtAuthenticationFilter trong SecurityContext
     *
     * @return userId của user hiện tại, null nếu không authenticated
     */
    public static Long getCurrentUserId() {
        try {
            Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
            if (authentication != null && authentication.getPrincipal() instanceof Map) {
                @SuppressWarnings("unchecked")
                Map<String, Object> principalData = (Map<String, Object>) authentication.getPrincipal();
                Object userIdObj = principalData.get("userId");

                if (userIdObj instanceof Number) {
                    return ((Number) userIdObj).longValue();
                }
                if (userIdObj instanceof String) {
                    try {
                        return Long.valueOf((String) userIdObj);
                    } catch (NumberFormatException e) {
                        log.warn("Cannot parse userId from string: {}", userIdObj);
                        return null;
                    }
                }
            }
        } catch (Exception e) {
            log.error("Error extracting userId from SecurityContext", e);
        }
        return null;
    }

    /**
     * Lấy email của user đang đăng nhập từ JWT token
     *
     * @return email của user hiện tại, null nếu không authenticated
     */
    public static String getCurrentUserEmail() {
        try {
            Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
            if (authentication != null && authentication.getPrincipal() instanceof Map) {
                @SuppressWarnings("unchecked")
                Map<String, Object> principalData = (Map<String, Object>) authentication.getPrincipal();
                return (String) principalData.get("email");
            }
        } catch (Exception e) {
            log.error("Error extracting email from SecurityContext", e);
        }
        return null;
    }

    /**
     * Lấy role của user đang đăng nhập từ JWT token
     *
     * @return role của user hiện tại (ADMIN, BUYER, SELLER), null nếu không authenticated
     */
    public static String getCurrentUserRole() {
        try {
            Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
            if (authentication != null && authentication.getPrincipal() instanceof Map) {
                @SuppressWarnings("unchecked")
                Map<String, Object> principalData = (Map<String, Object>) authentication.getPrincipal();
                return (String) principalData.get("role");
            }
        } catch (Exception e) {
            log.error("Error extracting role from SecurityContext", e);
        }
        return null;
    }

    /**
     * Kiểm tra user hiện tại có authenticated không
     *
     * @return true nếu user đã login và có valid token
     */
    public static boolean isAuthenticated() {
        return getCurrentUserId() != null;
    }

    /**
     * Kiểm tra user hiện tại có role cụ thể không
     *
     * @param role role cần kiểm tra (ADMIN, BUYER, SELLER)
     * @return true nếu user có role đó
     */
    public static boolean hasRole(String role) {
        String currentRole = getCurrentUserRole();
        return currentRole != null && currentRole.equalsIgnoreCase(role);
    }

    /**
     * Kiểm tra user hiện tại có phải là admin không
     *
     * @return true nếu user có role ADMIN
     */
    public static boolean isAdmin() {
        return hasRole("ADMIN");
    }

    /**
     * Kiểm tra user hiện tại có phải là buyer không
     *
     * @return true nếu user có role BUYER
     */
    public static boolean isBuyer() {
        return hasRole("BUYER");
    }

    /**
     * Kiểm tra user hiện tại có phải là seller không
     *
     * @return true nếu user có role SELLER
     */
    public static boolean isSeller() {
        return hasRole("SELLER");
    }

    /**
     * Lấy thông tin đầy đủ của user hiện tại
     *
     * @return CurrentUserInfo object chứa userId, email, role
     */
    public static CurrentUserInfo getCurrentUserInfo() {
        return new CurrentUserInfo(
                getCurrentUserId(),
                getCurrentUserEmail(),
                getCurrentUserRole()
        );
    }

    /**
     * Helper method để tạo unauthorized response
     * Có thể dùng trong controllers khi currentUserId == null
     *
     * @return formatted error message cho unauthorized access
     */
    public static String getUnauthorizedMessage() {
        return "Không có quyền truy cập - User chưa đăng nhập hoặc token không hợp lệ";
    }

    /**
     * Helper method để tạo forbidden response
     * Có thể dùng khi user không có quyền thực hiện action
     *
     * @param action action mà user đang cố thực hiện
     * @return formatted error message cho forbidden access
     */
    public static String getForbiddenMessage(String action) {
        return String.format("Bạn không có quyền thực hiện action: %s", action);
    }

    /**
     * Inner class để wrap thông tin user hiện tại
     */
    public static class CurrentUserInfo {
        private final Long userId;
        private final String email;
        private final String role;

        public CurrentUserInfo(Long userId, String email, String role) {
            this.userId = userId;
            this.email = email;
            this.role = role;
        }

        public Long getUserId() { return userId; }
        public String getEmail() { return email; }
        public String getRole() { return role; }
        public boolean isAuthenticated() { return userId != null; }
        public boolean isAdmin() { return "ADMIN".equalsIgnoreCase(role); }
        public boolean isBuyer() { return "BUYER".equalsIgnoreCase(role); }
        public boolean isSeller() { return "SELLER".equalsIgnoreCase(role); }

        @Override
        public String toString() {
            return String.format("CurrentUserInfo{userId=%d, email='%s', role='%s'}",
                    userId, email, role);
        }
    }

    /**
     * Debug method để log thông tin user hiện tại
     * Chỉ dùng cho development/debugging
     */
    public static void debugCurrentUser() {
        if (log.isDebugEnabled()) {
            CurrentUserInfo userInfo = getCurrentUserInfo();
            log.debug("Current user: {}", userInfo);
        }
    }
}
