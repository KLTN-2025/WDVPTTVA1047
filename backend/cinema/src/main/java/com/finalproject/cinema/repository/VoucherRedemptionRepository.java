package com.finalproject.cinema.repository;

import com.finalproject.cinema.entity.VoucherRedemption;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface VoucherRedemptionRepository extends JpaRepository<VoucherRedemption, Long> {
    boolean existsByVoucherVoucherIdAndUserId(Long voucherId, Long userId);
}


