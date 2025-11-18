package com.finalproject.cinema.service;

import com.finalproject.cinema.entity.Booking;
import com.finalproject.cinema.entity.BookingItem;
import com.finalproject.cinema.repository.BookingRepository;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

import jakarta.mail.internet.MimeMessage;
import java.math.BigDecimal;
import java.text.NumberFormat;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.Locale;

@Service
@Slf4j
public class EmailService {

    @Autowired
    private JavaMailSender mailSender;

    @Autowired
    private BookingRepository bookingRepository;

    public void sendBookingConfirmationEmail(Long bookingId) {
        try {
            Booking booking = bookingRepository.findById(bookingId)
                    .orElseThrow(() -> new RuntimeException("Booking not found: " + bookingId));

            if (booking.getUser() == null || booking.getUser().getEmail() == null) {
                log.warn("Cannot send email: User or email is null for booking {}", bookingId);
                return;
            }

            String toEmail = booking.getUser().getEmail();
            String subject = "Xác nhận đặt vé thành công - Cinema Hay";

            String emailBody = buildBookingConfirmationEmailBody(booking);

            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

            helper.setTo(toEmail);
            helper.setSubject(subject);
            helper.setText(emailBody, true); // true indicates HTML

            mailSender.send(message);
            log.info("Booking confirmation email sent successfully to {} for booking {}", toEmail, bookingId);

        } catch (Exception e) {
            log.error("Failed to send booking confirmation email for booking {}: ", bookingId, e);
            // Không throw exception để không ảnh hưởng đến luồng thanh toán
        }
    }

    private String buildBookingConfirmationEmailBody(Booking booking) {
        StringBuilder html = new StringBuilder();
        html.append("<!DOCTYPE html>");
        html.append("<html lang='vi'>");
        html.append("<head>");
        html.append("<meta charset='UTF-8'>");
        html.append("<meta name='viewport' content='width=device-width, initial-scale=1.0'>");
        html.append("<style>");
        html.append("body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; line-height: 1.6; color: #333; background-color: #f4f4f4; margin: 0; padding: 0; }");
        html.append(".container { max-width: 600px; margin: 0 auto; background-color: #ffffff; }");
        html.append(".header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; }");
        html.append(".header h1 { margin: 0; font-size: 28px; }");
        html.append(".content { padding: 30px; }");
        html.append(".info-section { background-color: #f8f9fa; padding: 20px; border-radius: 8px; margin-bottom: 20px; }");
        html.append(".info-row { display: flex; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid #e0e0e0; }");
        html.append(".info-row:last-child { border-bottom: none; }");
        html.append(".info-label { font-weight: 600; color: #555; }");
        html.append(".info-value { color: #333; }");
        html.append(".seats-section { margin-top: 20px; }");
        html.append(".seat-item { background-color: #fff; padding: 15px; margin: 10px 0; border-left: 4px solid #667eea; border-radius: 4px; }");
        html.append(".total-section { background-color: #fff3cd; padding: 20px; border-radius: 8px; margin-top: 20px; text-align: center; }");
        html.append(".total-amount { font-size: 24px; font-weight: bold; color: #d9534f; }");
        html.append(".footer { background-color: #333; color: white; padding: 20px; text-align: center; font-size: 14px; }");
        html.append("</style>");
        html.append("</head>");
        html.append("<body>");
        html.append("<div class='container'>");
        
        // Header
        html.append("<div class='header'>");
        html.append("<h1>🎬 Cinema Hay</h1>");
        html.append("<p style='margin: 10px 0 0 0; font-size: 18px;'>Xác nhận đặt vé thành công!</p>");
        html.append("</div>");

        // Content
        html.append("<div class='content'>");
        html.append("<p>Xin chào <strong>").append(booking.getUser().getFullName() != null ? booking.getUser().getFullName() : "Quý khách").append("</strong>,</p>");
        html.append("<p>Cảm ơn bạn đã đặt vé tại <strong>Cinema Hay</strong>. Đặt vé của bạn đã được xác nhận thành công!</p>");

        // Booking Info
        html.append("<div class='info-section'>");
        html.append("<h2 style='margin-top: 0; color: #667eea;'>Thông tin đặt vé</h2>");
        
        html.append("<div class='info-row'>");
        html.append("<span class='info-label'>Mã đặt vé:</span>");
        html.append("<span class='info-value'><strong>#").append(booking.getBookingId()).append("</strong></span>");
        html.append("</div>");

        // Get showtime info from first booking item
        if (booking.getBookingItems() != null && !booking.getBookingItems().isEmpty()) {
            BookingItem firstItem = booking.getBookingItems().get(0);
            if (firstItem.getShowtimeSeat() != null && firstItem.getShowtimeSeat().getShowtime() != null) {
                var showtime = firstItem.getShowtimeSeat().getShowtime();
                
                if (showtime.getMovie() != null) {
                    html.append("<div class='info-row'>");
                    html.append("<span class='info-label'>Phim:</span>");
                    html.append("<span class='info-value'>").append(showtime.getMovie().getMovieName()).append("</span>");
                    html.append("</div>");
                }

                if (showtime.getRoom() != null) {
                    html.append("<div class='info-row'>");
                    html.append("<span class='info-label'>Phòng chiếu:</span>");
                    html.append("<span class='info-value'>").append(showtime.getRoom().getRoomName()).append("</span>");
                    html.append("</div>");
                }

                if (showtime.getStartTime() != null) {
                    DateTimeFormatter formatter = DateTimeFormatter.ofPattern("dd/MM/yyyy 'lúc' HH:mm");
                    html.append("<div class='info-row'>");
                    html.append("<span class='info-label'>Thời gian chiếu:</span>");
                    html.append("<span class='info-value'>").append(showtime.getStartTime().format(formatter)).append("</span>");
                    html.append("</div>");
                }
            }
        }

        html.append("<div class='info-row'>");
        html.append("<span class='info-label'>Trạng thái:</span>");
        html.append("<span class='info-value'><strong style='color: #28a745;'>").append(getStatusText(booking.getStatus())).append("</strong></span>");
        html.append("</div>");

        html.append("</div>"); // End info-section

        // Seats Info
        if (booking.getBookingItems() != null && !booking.getBookingItems().isEmpty()) {
            html.append("<div class='seats-section'>");
            html.append("<h2 style='color: #667eea;'>Thông tin ghế đã đặt</h2>");
            
            for (BookingItem item : booking.getBookingItems()) {
                if (item.getShowtimeSeat() != null && item.getShowtimeSeat().getSeat() != null) {
                    var seat = item.getShowtimeSeat().getSeat();
                    html.append("<div class='seat-item'>");
                    html.append("<strong>Ghế: ").append(formatSeatNumber(seat.getRowIndex(), seat.getColIndex())).append("</strong>");
                    if (seat.getSeatType() != null) {
                        html.append(" - Loại: ").append(seat.getSeatType().getName());
                    }
                    html.append("<br>");
                    html.append("Giá: ").append(formatPrice(item.getPrice()));
                    html.append("</div>");
                }
            }
            
            html.append("</div>"); // End seats-section
        }

        // Total Amount
        html.append("<div class='total-section'>");
        html.append("<p style='margin: 0 0 10px 0; font-size: 18px;'>Tổng tiền thanh toán:</p>");
        html.append("<p class='total-amount'>").append(formatPrice(booking.getTotalAmount())).append("</p>");
        html.append("</div>");

        // Important Notes
        html.append("<div style='background-color: #d1ecf1; padding: 15px; border-radius: 8px; margin-top: 20px; border-left: 4px solid #0c5460;'>");
        html.append("<p style='margin: 0; color: #0c5460;'><strong>Lưu ý quan trọng:</strong></p>");
        html.append("<ul style='margin: 10px 0 0 20px; color: #0c5460;'>");
        html.append("<li>Vui lòng đến rạp trước 15 phút để làm thủ tục vào rạp</li>");
        html.append("<li>Mang theo email này hoặc mã đặt vé để đối chiếu</li>");
        html.append("<li>Vé đã được xác nhận, không thể hoàn tiền nếu không có lý do chính đáng</li>");
        html.append("</ul>");
        html.append("</div>");

        html.append("<p style='margin-top: 30px;'>Trân trọng,<br><strong>Đội ngũ Cinema Hay</strong></p>");
        html.append("</div>"); // End content

        // Footer
        html.append("<div class='footer'>");
        html.append("<p style='margin: 0;'>© 2025 Cinema Hay. All rights reserved.</p>");
        html.append("<p style='margin: 5px 0 0 0; font-size: 12px;'>Email này được gửi tự động, vui lòng không trả lời.</p>");
        html.append("</div>");

        html.append("</div>"); // End container
        html.append("</body>");
        html.append("</html>");

        return html.toString();
    }

    private String formatPrice(BigDecimal price) {
        if (price == null) return "0 ₫";
        NumberFormat formatter = NumberFormat.getNumberInstance(new Locale("vi", "VN"));
        return formatter.format(price.longValue()) + " ₫";
    }

    private String getStatusText(Booking.BookingStatus status) {
        switch (status) {
            case CONFIRMED:
                return "Đã xác nhận";
            case PENDING_PAYMENT:
                return "Chờ thanh toán";
            case CANCELLED:
                return "Đã hủy";
            case REFUNDED:
                return "Đã hoàn tiền";
            case RESCHEDULED:
                return "Đã đổi lịch";
            default:
                return status.toString();
        }
    }

    /**
     * Chuyển đổi rowIndex (số) thành chữ cái (1->A, 2->B, ...)
     * Và giữ nguyên colIndex
     * Ví dụ: rowIndex=1, colIndex=5 -> "A5"
     */
    private String formatSeatNumber(Integer rowIndex, Integer colIndex) {
        if (rowIndex == null || colIndex == null) {
            return "N/A";
        }
        
        // Chuyển rowIndex thành chữ cái: 1->A, 2->B, 3->C, ...
        char rowLetter = (char) ('A' + (rowIndex - 1));
        
        return String.valueOf(rowLetter) + colIndex;
    }
}
