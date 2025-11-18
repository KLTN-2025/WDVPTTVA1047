package com.finalproject.cinema.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "payos_webhook_logs")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class PayosWebhookLog {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(name = "payment_id")
    private Long paymentId;
    
    @Column(name = "order_code")
    private Long orderCode;
    
    @Column(name = "payment_link_id", length = 255)
    private String paymentLinkId;
    
    @Column(name = "event_type", length = 100)
    private String eventType;
    
    @Column(name = "signature", length = 512)
    private String signature;
    
    @Column(name = "payload_json", columnDefinition = "TINYTEXT")
    private String payloadJson;
    
    @Column(name = "dedupe_key", length = 255)
    private String dedupeKey;
    
    @Column(name = "retry_count", nullable = false)
    private Integer retryCount = 0;
    
    @CreationTimestamp
    @Column(name = "received_at", nullable = false, updatable = false)
    private LocalDateTime receivedAt;
    
    @Column(name = "processed", nullable = false)
    private Boolean processed = false;
    
    @Column(name = "error_message", length = 1000)
    private String errorMessage;
}
