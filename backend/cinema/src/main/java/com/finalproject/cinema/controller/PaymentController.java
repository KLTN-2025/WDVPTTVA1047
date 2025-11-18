package com.finalproject.cinema.controller;

import com.finalproject.cinema.dto.request.CreatePaymentLinkRequest;
import com.finalproject.cinema.dto.response.ApiResponse;
import com.finalproject.cinema.entity.Booking;
import com.finalproject.cinema.entity.PaymentLink;
import com.finalproject.cinema.repository.BookingRepository;
import com.finalproject.cinema.service.PaymentService;
import com.finalproject.cinema.utils.SecurityUtil;
import jakarta.validation.Valid;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Optional;

@RestController
@RequestMapping("/api/payments")
@Slf4j
public class PaymentController {

    @Autowired
    private PaymentService paymentService;
    
    @Autowired
    private BookingRepository bookingRepository;

    @PostMapping("/links")
    public ResponseEntity<PaymentLink> createPaymentLink(@Valid @RequestBody CreatePaymentLinkRequest request) {
        Long buyerId = SecurityUtil.getCurrentUserId();
        if (buyerId == null) {
            return ResponseEntity.status(401).build();
        }
        PaymentLink link = paymentService.createPaymentLink(buyerId, request);
        return ResponseEntity.ok(link);
    }

    @PostMapping("/links/auto")
    public ResponseEntity<PaymentLink> createPaymentLinkAuto(@RequestParam Long bookingId,
                                                            @RequestParam String returnUrl,
                                                            @RequestParam String cancelUrl) {
        Long buyerId = SecurityUtil.getCurrentUserId();
        if (buyerId == null) {
            return ResponseEntity.status(401).build();
        }
        PaymentLink link = paymentService.createPaymentLinkFromBooking(buyerId, bookingId, returnUrl, cancelUrl);
        return ResponseEntity.ok(link);
    }

    // Create payment link with voucher (override amount, defer voucher consume until webhook success)
    @PostMapping("/links/with-voucher")
    public ResponseEntity<PaymentLink> createPaymentLinkWithVoucher(@RequestParam Long bookingId,
                                                                    @RequestParam String returnUrl,
                                                                    @RequestParam String cancelUrl,
                                                                    @RequestParam Long amount, // VND integer
                                                                    @RequestParam String voucherCode,
                                                                    @RequestParam Integer discountPercent) {
        Long buyerId = SecurityUtil.getCurrentUserId();
        if (buyerId == null) {
            return ResponseEntity.status(401).build();
        }
        java.math.BigDecimal amountDecimal = new java.math.BigDecimal(amount);
        PaymentLink link = paymentService.createPaymentLinkWithVoucher(
                buyerId, bookingId, returnUrl, cancelUrl, amountDecimal, voucherCode, discountPercent
        );
        return ResponseEntity.ok(link);
    }

    @PostMapping("/webhook")
    public ResponseEntity<ApiResponse> webhook(
            @RequestHeader(value = "x-payos-signature", required = false) String signature,
            @RequestBody String payload) {
        try {
            log.info("Received webhook payload: {}", payload);
            paymentService.handleWebhook(signature != null ? signature : "no-signature", payload);
            return ResponseEntity.ok(new ApiResponse("Webhook processed successfully", null));
        } catch (Exception e) {
            log.error("Error processing webhook: ", e);
            return ResponseEntity.badRequest()
                    .body(new ApiResponse("Error processing webhook: " + e.getMessage(), null));
        }
    }
    
    // ============= CONFIRM PAYMENT (Called from frontend after successful payment) =============
    @PostMapping("/confirm")
    public ResponseEntity<ApiResponse> confirmPayment(@RequestParam Long bookingId) {
        try {
            Long userId = SecurityUtil.getCurrentUserId();
            if (userId == null) {
                return ResponseEntity.status(401)
                        .body(new ApiResponse("User not authenticated", null));
            }
            
            log.info("Confirming payment for booking: {} by user: {}", bookingId, userId);
            
            // Verify booking belongs to current user
            Optional<Booking> bookingOpt = bookingRepository.findById(bookingId);
            if (!bookingOpt.isPresent()) {
                return ResponseEntity.status(404)
                        .body(new ApiResponse("Booking not found", null));
            }
            
            Booking booking = bookingOpt.get();
            if (!booking.getUser().getUserId().equals(userId)) {
                return ResponseEntity.status(403)
                        .body(new ApiResponse("You don't have permission to confirm this booking", null));
            }
            
            // Confirm payment
            paymentService.confirmPayment(bookingId);
            
            return ResponseEntity.ok(new ApiResponse("Payment confirmed successfully", null));
            
        } catch (Exception e) {
            log.error("Error confirming payment: ", e);
            return ResponseEntity.status(500)
                    .body(new ApiResponse("Error confirming payment: " + e.getMessage(), null));
        }
    }
}
