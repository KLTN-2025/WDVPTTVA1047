package com.finalproject.cinema.controller;

import com.finalproject.cinema.dto.response.ApiResponse;
import com.finalproject.cinema.service.VoucherService;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;

@RestController
public class VoucherController {
    private final VoucherService voucherService;

    public VoucherController(VoucherService voucherService) {
        this.voucherService = voucherService;
    }

    // Admin endpoints
    @PostMapping("/api/admin/vouchers")
    public ResponseEntity<ApiResponse> createVoucher(
            @RequestParam String code,
            @RequestParam(required = false) String description,
            @RequestParam Integer discountPercent,
            @RequestParam Integer quantity,
            @RequestParam(required = false) Double minAmount,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime startAt,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime endAt,
            @RequestParam(required = false) Boolean active
    ) {
        return voucherService.createVoucher(code, description, discountPercent, quantity, minAmount, startAt, endAt, active);
    }

    @GetMapping("/api/admin/vouchers")
    public ResponseEntity<ApiResponse> listVouchers() {
        return voucherService.listVouchers();
    }

    @GetMapping("/api/vouchers/available")
    public ResponseEntity<ApiResponse> listAvailable(@RequestParam(required = false) Double amount) {
        return voucherService.listAvailable(amount);
    }

    // Public endpoints
    @PostMapping("/api/vouchers/preview")
    public ResponseEntity<ApiResponse> previewVoucher(
            @RequestParam String code,
            @RequestParam(required = false) Double amount
    ) {
        return voucherService.previewVoucher(code, amount);
    }

    @PostMapping("/api/vouchers/apply")
    public ResponseEntity<ApiResponse> applyVoucher(
            @RequestParam String code,
            @RequestParam(required = false) Double amount,
            @RequestParam(required = false) Long bookingId,
            @RequestParam(required = false) Long userId
    ) {
        return voucherService.applyVoucher(code, amount, bookingId, userId);
    }
}


