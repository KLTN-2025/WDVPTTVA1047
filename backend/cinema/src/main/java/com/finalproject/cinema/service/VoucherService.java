package com.finalproject.cinema.service;

import com.finalproject.cinema.dto.response.ApiResponse;
import com.finalproject.cinema.entity.Voucher;
import com.finalproject.cinema.entity.VoucherRedemption;
import com.finalproject.cinema.repository.VoucherRedemptionRepository;
import com.finalproject.cinema.repository.VoucherRepository;
import com.finalproject.cinema.utils.SecurityUtil;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.Objects;

@Service
public class VoucherService {
    private final VoucherRepository voucherRepository;
    private final VoucherRedemptionRepository voucherRedemptionRepository;

    public VoucherService(VoucherRepository voucherRepository,
                          VoucherRedemptionRepository voucherRedemptionRepository) {
        this.voucherRepository = voucherRepository;
        this.voucherRedemptionRepository = voucherRedemptionRepository;
    }

    // Admin: create voucher
    public ResponseEntity<ApiResponse> createVoucher(String code, String description, Integer discountPercent,
                                                     Integer quantity, Double minAmount,
                                                     LocalDateTime startAt, LocalDateTime endAt, Boolean active) {
        Voucher v = new Voucher();
        v.setCode(code.trim());
        v.setDescription(description);
        v.setDiscountPercent(discountPercent);
        v.setQuantity(quantity);
        v.setUsedCount(0);
        v.setMinAmount(minAmount);
        v.setStartAt(startAt);
        v.setEndAt(endAt);
        v.setActive(active != null ? active : Boolean.TRUE);
        Voucher saved = voucherRepository.save(v);
        return ResponseEntity.ok(new ApiResponse("Tạo voucher thành công", saved));
    }

    // Admin: list vouchers
    public ResponseEntity<ApiResponse> listVouchers() {
        List<Voucher> list = voucherRepository.findAll();
        return ResponseEntity.ok(new ApiResponse("Danh sách voucher", list));
    }

    // Public: list available vouchers (optionally filter by min amount)
    public ResponseEntity<ApiResponse> listAvailable(Double amount) {
        Long userId = SecurityUtil.getCurrentUserId();
        List<Voucher> list = voucherRepository.findAll().stream()
                .filter(this::isUsable)
                .filter(v -> v.getMinAmount() == null || amount == null || amount >= v.getMinAmount())
                .filter(v -> {
                    if (userId == null) return true;
                    return !voucherRedemptionRepository.existsByVoucherVoucherIdAndUserId(v.getVoucherId(), userId);
                })
                .toList();
        return ResponseEntity.ok(new ApiResponse("Danh sách voucher khả dụng", list));
    }

    // Public: preview voucher without consuming
    public ResponseEntity<ApiResponse> previewVoucher(String code, Double amount) {
        Long userId = SecurityUtil.getCurrentUserId();
        Voucher v = voucherRepository.findByCodeIgnoreCase(code.trim())
                .orElse(null);
        if (v == null || !isUsable(v)) {
            return ResponseEntity.badRequest().body(new ApiResponse("Voucher không hợp lệ hoặc đã hết", null));
        }
        if (userId != null && voucherRedemptionRepository.existsByVoucherVoucherIdAndUserId(v.getVoucherId(), userId)) {
            return ResponseEntity.badRequest().body(new ApiResponse("Bạn đã sử dụng voucher này rồi", null));
        }
        if (v.getMinAmount() != null && amount != null && amount < v.getMinAmount()) {
            return ResponseEntity.badRequest().body(new ApiResponse("Đơn hàng không đạt giá trị tối thiểu", null));
        }
        double discount = (amount != null ? amount : 0D) * v.getDiscountPercent() / 100.0;
        return ResponseEntity.ok(new ApiResponse("Áp dụng voucher thành công", Map.of(
                "code", v.getCode(),
                "discountPercent", v.getDiscountPercent(),
                "discount", discount
        )));
    }

    private boolean isUsable(Voucher v) {
        if (Boolean.FALSE.equals(v.getActive())) return false;
        if (v.getUsedCount() >= v.getQuantity()) return false;
        LocalDateTime now = LocalDateTime.now();
        if (v.getStartAt() != null && now.isBefore(v.getStartAt())) return false;
        if (v.getEndAt() != null && now.isAfter(v.getEndAt())) return false;
        return true;
    }

    // Public: apply voucher and consume 1 quantity
    @Transactional
    public ResponseEntity<ApiResponse> applyVoucher(String code, Double amount, Long bookingId, Long userId) {
        Voucher v = voucherRepository.lockByCode(code.trim())
                .orElse(null);
        if (v == null || !isUsable(v)) {
            return ResponseEntity.badRequest().body(new ApiResponse("Voucher không hợp lệ hoặc đã hết", null));
        }
        if (userId != null && voucherRedemptionRepository.existsByVoucherVoucherIdAndUserId(v.getVoucherId(), userId)) {
            return ResponseEntity.badRequest().body(new ApiResponse("Bạn đã sử dụng voucher này rồi", null));
        }
        if (v.getMinAmount() != null && amount != null && amount < v.getMinAmount()) {
            return ResponseEntity.badRequest().body(new ApiResponse("Đơn hàng không đạt giá trị tối thiểu", null));
        }
        // consume 1
        v.setUsedCount(v.getUsedCount() + 1);
        voucherRepository.save(v);

        VoucherRedemption red = new VoucherRedemption();
        red.setVoucher(v);
        red.setBookingId(bookingId);
        red.setUserId(userId);
        red.setDiscountPercent(v.getDiscountPercent());
        voucherRedemptionRepository.save(red);

        double discount = (amount != null ? amount : 0D) * v.getDiscountPercent() / 100.0;
        return ResponseEntity.ok(new ApiResponse("Áp dụng voucher thành công", Map.of(
                "code", v.getCode(),
                "discountPercent", v.getDiscountPercent(),
                "discount", discount
        )));
    }
}


