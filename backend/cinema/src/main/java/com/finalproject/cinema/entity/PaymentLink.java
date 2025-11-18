package com.finalproject.cinema.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "payment_links")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class PaymentLink {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(name = "payment_id", nullable = false)
    private Long paymentId;
    
    @Column(name = "order_code", nullable = false, unique = true)
    private Long orderCode;
    
    @Column(name = "payment_link_id", nullable = false, length = 255)
    private String paymentLinkId;
    
    @Column(name = "checkout_url", length = 1024)
    private String checkoutUrl;
    
    @Column(name = "qr_code", columnDefinition = "TINYTEXT")
    private String qrCode;
    
    @Column(name = "expired_at_epoch")
    private Long expiredAtEpoch;
    
    @Column(name = "expired_at")
    private LocalDateTime expiredAt;
    
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 16)
    private Status status = Status.PENDING;
    
    @Column(name = "buyer_name", length = 255)
    private String buyerName;
    
    @Column(name = "buyer_email", length = 255)
    private String buyerEmail;
    
    @Column(name = "buyer_phone", length = 50)
    private String buyerPhone;
    
    @Column(name = "request_signature", length = 512)
    private String requestSignature;
    
    @Column(name = "response_signature", length = 512)
    private String responseSignature;
    
    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;
    
    @UpdateTimestamp
    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;
    
    public enum Status { PENDING, PAID, CANCELLED, EXPIRED }
}
