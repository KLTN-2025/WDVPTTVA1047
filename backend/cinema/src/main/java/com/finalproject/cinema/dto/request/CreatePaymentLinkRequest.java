package com.finalproject.cinema.dto.request;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class CreatePaymentLinkRequest {
    @NotNull(message = "Booking ID không được để trống")
    private Long bookingId;

    @NotNull(message = "Số tiền không được để trống")
    @Min(value = 1000, message = "Số tiền phải lớn hơn 1000")
    private BigDecimal amount;

    @NotBlank(message = "Mô tả không được để trống")
    private String description;

    @NotBlank(message = "Return URL không được để trống")
    private String returnUrl;

    @NotBlank(message = "Cancel URL không được để trống")
    private String cancelUrl;
}
