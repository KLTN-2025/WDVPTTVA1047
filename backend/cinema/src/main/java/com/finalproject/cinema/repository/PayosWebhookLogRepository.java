package com.finalproject.cinema.repository;

import com.finalproject.cinema.entity.PayosWebhookLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface PayosWebhookLogRepository extends JpaRepository<PayosWebhookLog, Long> {
}
