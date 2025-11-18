package com.finalproject.cinema.exception;


import com.finalproject.cinema.dto.response.ApiResponse;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ControllerAdvice;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.context.request.WebRequest;

import java.util.HashMap;
import java.util.Map;

@ControllerAdvice
public class GlobalExceptionHandler {
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ApiResponse> handleValidationExceptions(MethodArgumentNotValidException ex) {
        Map<String, String> errors = new HashMap<>();
        ex.getBindingResult().getFieldErrors().forEach(error -> {
            String fieldName = error.getField();
            String defaultMessage = error.getDefaultMessage();
            
            // Translate common validation messages to Vietnamese
            String vietnameseMessage = translateValidationMessage(fieldName, defaultMessage);
            errors.put(fieldName, vietnameseMessage);
        });

        // Get first error message for main message
        String firstError = errors.values().iterator().hasNext() 
            ? errors.values().iterator().next() 
            : "Dữ liệu không hợp lệ";
        
        return new ResponseEntity<>(new ApiResponse(firstError, errors), HttpStatus.BAD_REQUEST);
    }
    
    private String translateValidationMessage(String fieldName, String message) {
        // Translate common validation messages to Vietnamese
        if (message.contains("required") || message.contains("not be blank")) {
            if (fieldName.contains("oldPassword")) {
                return "Mật khẩu cũ không được để trống";
            } else if (fieldName.contains("newPassword")) {
                return "Mật khẩu mới không được để trống";
            } else if (fieldName.contains("confirmPassword")) {
                return "Xác nhận mật khẩu không được để trống";
            }
            return "Trường này không được để trống";
        }
        
        if (message.contains("between 8 and 100 characters") || message.contains("at least 8")) {
            return "Mật khẩu phải có từ 8-100 ký tự";
        }
        
        if (message.contains("lowercase") || message.contains("uppercase") || 
            message.contains("number") || message.contains("special character")) {
            return "Mật khẩu phải có ít nhất 1 chữ thường, 1 chữ hoa, 1 số và 1 ký tự đặc biệt";
        }
        
        // Return original message if no translation found
        return message;
    }

    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<ApiResponse> handleIllegalArgumentException(IllegalArgumentException ex) {
        return new ResponseEntity<>(new ApiResponse("Invalid Argument: " + ex.getMessage(), null), HttpStatus.BAD_REQUEST);
    }

    // Handle global exceptions
    @ExceptionHandler(Exception.class)
    public ResponseEntity<ApiResponse> handleGlobalException(Exception ex, WebRequest request) {
        return new ResponseEntity<>(new ApiResponse("An error occurred: " + ex.getMessage(), null), HttpStatus.INTERNAL_SERVER_ERROR);
    }
}
