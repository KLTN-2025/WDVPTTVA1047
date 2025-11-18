package com.finalproject.cinema.repository;

import com.finalproject.cinema.entity.PaymentLink;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface PaymentLinkRepository extends JpaRepository<PaymentLink, Long> {
    Optional<PaymentLink> findByOrderCode(Long orderCode);
    Optional<PaymentLink> findByPaymentId(Long paymentId);
}
