package com.finalproject.cinema.service;

import com.finalproject.cinema.entity.Booking;
import com.finalproject.cinema.entity.BookingItem;
import com.finalproject.cinema.entity.ShowtimeSeat;
import com.finalproject.cinema.repository.BookingItemRepository;
import com.finalproject.cinema.repository.BookingRepository;
import com.finalproject.cinema.repository.ShowtimeSeatRepository;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
@Slf4j
public class BookingCleanupService {

    @Autowired
    private BookingRepository bookingRepository;

    @Autowired
    private BookingItemRepository bookingItemRepository;

    @Autowired
    private ShowtimeSeatRepository showtimeSeatRepository;

    /**
     * Tự động hủy booking chưa thanh toán sau 30 phút
     * Chạy mỗi 5 phút để kiểm tra
     */
    @Scheduled(fixedRate = 300000) // 5 phút = 300000 milliseconds
    @Transactional
    public void cleanupExpiredBookings() {
        try {
            LocalDateTime thirtyMinutesAgo = LocalDateTime.now().minusMinutes(30);
            
            // Tìm tất cả booking có status PENDING_PAYMENT và tạo hơn 30 phút trước
            List<Booking> expiredBookings = bookingRepository.findByStatus(Booking.BookingStatus.PENDING_PAYMENT)
                    .stream()
                    .filter(booking -> booking.getCreatedAt().isBefore(thirtyMinutesAgo))
                    .toList();

            if (expiredBookings.isEmpty()) {
                log.debug("Không có booking nào hết hạn cần xóa");
                return;
            }

            log.info("Tìm thấy {} booking hết hạn, bắt đầu cleanup", expiredBookings.size());

            int cleanedCount = 0;
            for (Booking booking : expiredBookings) {
                try {
                    // Lấy tất cả booking items
                    List<BookingItem> bookingItems = bookingItemRepository.findByBookingBookingId(booking.getBookingId());
                    
                    // Release tất cả seats về AVAILABLE
                    for (BookingItem item : bookingItems) {
                        ShowtimeSeat showtimeSeat = item.getShowtimeSeat();
                        if (showtimeSeat != null) {
                            showtimeSeat.setStatus(ShowtimeSeat.SeatStatus.AVAILABLE);
                            showtimeSeat.setBookingItem(null); // Xóa relationship 1-1
                            showtimeSeatRepository.save(showtimeSeat);
                        }
                    }
                    
                    // Cập nhật status booking thành CANCELLED
                    booking.setStatus(Booking.BookingStatus.CANCELLED);
                    bookingRepository.save(booking);
                    
                    cleanedCount++;
                    log.info("Đã hủy booking {} (tạo lúc: {})", booking.getBookingId(), booking.getCreatedAt());
                    
                } catch (Exception e) {
                    log.error("Lỗi khi cleanup booking {}: {}", booking.getBookingId(), e.getMessage(), e);
                }
            }

            log.info("Hoàn thành cleanup: đã hủy {}/{} booking hết hạn", cleanedCount, expiredBookings.size());
            
        } catch (Exception e) {
            log.error("Lỗi trong scheduled task cleanupExpiredBookings: {}", e.getMessage(), e);
        }
    }
}








