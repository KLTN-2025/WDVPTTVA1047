package com.finalproject.cinema.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.finalproject.cinema.dto.request.CreatePaymentLinkRequest;
import com.finalproject.cinema.entity.*;
import com.finalproject.cinema.repository.*;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import vn.payos.PayOS;
import vn.payos.model.v2.paymentRequests.CreatePaymentLinkResponse;
import vn.payos.model.v2.paymentRequests.PaymentLinkItem;
import vn.payos.service.blocking.v2.paymentRequests.PaymentRequestsService;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Service
@Slf4j
public class PaymentService {

    private final PaymentRepository paymentRepository;
    private final PaymentItemRepository paymentItemRepository;
    private final PaymentLinkRepository paymentLinkRepository;
    private final BookingRepository bookingRepository;
    private final BookingItemRepository bookingItemRepository;
    private final ShowtimeSeatRepository showtimeSeatRepository;
    private final PayosWebhookLogRepository payosWebhookLogRepository;
    private final PayOS payOS;
    
    @Autowired
    private EmailService emailService;
    
    @Autowired
    private ObjectMapper objectMapper;

    public PaymentService(PaymentRepository paymentRepository,
                          PaymentItemRepository paymentItemRepository,
                          PaymentLinkRepository paymentLinkRepository,
                          BookingRepository bookingRepository,
                          BookingItemRepository bookingItemRepository,
                          ShowtimeSeatRepository showtimeSeatRepository,
                          PayosWebhookLogRepository payosWebhookLogRepository,
                          PayOS payOS) {
        this.paymentRepository = paymentRepository;
        this.paymentItemRepository = paymentItemRepository;
        this.paymentLinkRepository = paymentLinkRepository;
        this.bookingRepository = bookingRepository;
        this.bookingItemRepository = bookingItemRepository;
        this.showtimeSeatRepository = showtimeSeatRepository;
        this.payosWebhookLogRepository = payosWebhookLogRepository;
        this.payOS = payOS;
    }

    private String safeDescription(String desc) {
        if (desc == null) return null;
        // PayOS giới hạn mô tả tối đa 25 ký tự
        return desc.length() > 25 ? desc.substring(0, 25) : desc;
    }

    private String buildDescription(Long bookingId, boolean withVoucher) {
        String base = withVoucher ? ("Dat ve #" + bookingId + " - voucher") : ("Dat ve #" + bookingId);
        return safeDescription(base);
    }

    @Transactional
    public PaymentLink createPaymentLink(Long buyerId, CreatePaymentLinkRequest req) {
        // Validate booking
        Booking booking = bookingRepository.findById(req.getBookingId())
                .orElseThrow(() -> new RuntimeException("Booking not found: " + req.getBookingId()));

        // Check if payment already exists
        Payment payment = paymentRepository.findByBookingId(req.getBookingId())
                .orElse(null);

        if (payment == null) {
            // Create new Payment
            payment = new Payment();
            payment.setBookingId(req.getBookingId());
            payment.setBuyerId(buyerId);
            payment.setAmount(req.getAmount());
            payment.setDescription(safeDescription(req.getDescription()));
            payment.setStatus(Payment.Status.PENDING);
            payment.setMethod(Payment.Method.PAYOS);
            payment = paymentRepository.save(payment);

            // Create PaymentItems from BookingItems
            List<BookingItem> bookingItems = bookingItemRepository.findByBookingBookingId(req.getBookingId());
            for (BookingItem bookingItem : bookingItems) {
                PaymentItem paymentItem = new PaymentItem();
                paymentItem.setPaymentId(payment.getId());
                paymentItem.setBookingItemId(bookingItem.getItemId());
                
                // Get item name from booking item (seat info)
                if (bookingItem.getShowtimeSeat() != null && bookingItem.getShowtimeSeat().getSeat() != null) {
                    var seat = bookingItem.getShowtimeSeat().getSeat();
                    String seatCode = formatSeatNumber(seat.getRowIndex(), seat.getColIndex());
                    paymentItem.setName("Vé ghế " + seatCode);
                } else {
                    paymentItem.setName("Vé xem phim");
                }
                
                paymentItem.setQuantity(1);
                paymentItem.setPrice(bookingItem.getPrice());
                paymentItem.setUnit("vé");
                paymentItemRepository.save(paymentItem);
            }
        } else {
            // Update amount/description if recreating link (e.g., applied voucher)
            try {
                if (payment.getStatus() == Payment.Status.PENDING) {
                    if (req.getAmount() != null && req.getAmount().compareTo(payment.getAmount()) != 0) {
                        payment.setAmount(req.getAmount());
                    }
                    if (req.getDescription() != null) {
                        payment.setDescription(safeDescription(req.getDescription()));
                    }
                    payment = paymentRepository.save(payment);
                }
            } catch (Exception ignored) {}
        }

        // Create PayOS payment link
        try {
            List<PaymentLinkItem> items = new ArrayList<>();
            // Không cần khớp sum items với amount, PayOS sử dụng amount làm tổng thanh toán.
            // Có thể đính kèm 1 item tổng quát để mô tả.
            PaymentLinkItem itemData = PaymentLinkItem.builder()
                    .name(payment.getDescription() != null ? payment.getDescription() : "Thanh toán đặt vé")
                    .quantity(1)
                    .price(payment.getAmount().longValue())
                    .build();
            items.add(itemData);

            Long orderCode = System.currentTimeMillis() % 1000000000L; // 9 digits
            
            // Sử dụng builder pattern với PayOS SDK 2.0.0
            vn.payos.model.v2.paymentRequests.CreatePaymentLinkRequest paymentData = 
                    vn.payos.model.v2.paymentRequests.CreatePaymentLinkRequest.builder()
                    .orderCode(orderCode)
                    .amount(payment.getAmount().longValue())
                    .description(payment.getDescription())
                    .items(items)
                    .returnUrl(req.getReturnUrl())
                    .cancelUrl(req.getCancelUrl())
                    .build();

            // PayOS SDK 2.0.0 - sử dụng PaymentRequestsService để tạo payment link
            CreatePaymentLinkResponse checkoutResponse = null;
            try {
                // PayOS SDK 2.0.0 sử dụng service pattern: paymentRequests() -> PaymentRequestsService
                PaymentRequestsService paymentRequestsService = payOS.paymentRequests();
                
                if (paymentRequestsService == null) {
                    throw new RuntimeException("Không thể lấy PaymentRequestsService từ PayOS");
                }
                
                // Thử gọi method create trực tiếp
                try {
                    checkoutResponse = paymentRequestsService.create(paymentData);
                } catch (NoSuchMethodError e) {
                    // Nếu method create không tồn tại, thử tìm method đúng bằng reflection
                    log.warn("Method create không tồn tại, thử tìm method đúng...");
                    java.lang.reflect.Method[] methods = paymentRequestsService.getClass().getMethods();
                    
                    for (java.lang.reflect.Method m : methods) {
                        String methodName = m.getName().toLowerCase();
                        if ((methodName.equals("create") || methodName.contains("payment") || methodName.contains("link")) &&
                            m.getParameterCount() == 1) {
                            try {
                                Object result = m.invoke(paymentRequestsService, paymentData);
                                if (result != null && CreatePaymentLinkResponse.class.isAssignableFrom(result.getClass())) {
                                    checkoutResponse = (CreatePaymentLinkResponse) result;
                                    log.info("Found PaymentRequestsService method: " + m.getName());
                                    break;
                                }
                            } catch (Exception ex) {
                                // Method không phù hợp
                            }
                        }
                    }
                    
                    if (checkoutResponse == null) {
                        throw new RuntimeException("Không tìm thấy method phù hợp trong PaymentRequestsService");
                    }
                } catch (Exception e) {
                    // Nếu có lỗi khác, thử tìm method bằng reflection
                    log.warn("Lỗi khi gọi create(), thử tìm method đúng bằng reflection: " + e.getMessage());
                    java.lang.reflect.Method[] methods = paymentRequestsService.getClass().getMethods();
                    
                    for (java.lang.reflect.Method m : methods) {
                        if (m.getParameterCount() == 1) {
                            try {
                                Object result = m.invoke(paymentRequestsService, paymentData);
                                if (result != null && CreatePaymentLinkResponse.class.isAssignableFrom(result.getClass())) {
                                    checkoutResponse = (CreatePaymentLinkResponse) result;
                                    log.info("Found PaymentRequestsService method by reflection: " + m.getName());
                                    break;
                                }
                            } catch (Exception ex) {
                                // Method không phù hợp
                            }
                        }
                    }
                    
                    if (checkoutResponse == null) {
                        throw new RuntimeException("Không tìm thấy method phù hợp trong PaymentRequestsService: " + e.getMessage(), e);
                    }
                }
                
            } catch (RuntimeException e) {
                throw e;
            } catch (Exception e) {
                log.error("Lỗi khi gọi PayOS PaymentRequestsService: " + e.getMessage(), e);
                throw new RuntimeException("Lỗi khi tạo payment link: " + e.getMessage(), e);
            }
            
            // Đảm bảo checkoutResponse đã được khởi tạo
            if (checkoutResponse == null) {
                throw new RuntimeException("checkoutResponse không được khởi tạo");
            }

            // Create or update PaymentLink
            PaymentLink paymentLink = paymentLinkRepository.findByOrderCode((long) orderCode)
                    .orElse(new PaymentLink());
            
            paymentLink.setPaymentId(payment.getId());
            paymentLink.setOrderCode((long) orderCode);
            
            // PayOS SDK 2.0.0 - sử dụng reflection để lấy dữ liệu từ response
            try {
                // Log tất cả các methods có sẵn trong response để debug
                java.lang.reflect.Method[] responseMethods = checkoutResponse.getClass().getMethods();
                StringBuilder methodsLog = new StringBuilder("\n=== CreatePaymentLinkResponse methods ===\n");
                for (java.lang.reflect.Method m : responseMethods) {
                    if (m.getName().startsWith("get") && m.getParameterCount() == 0) {
                        try {
                            Object value = m.invoke(checkoutResponse);
                            methodsLog.append("  - ").append(m.getName())
                                .append("() -> ").append(m.getReturnType().getSimpleName())
                                .append(" = ").append(value != null ? value.toString() : "null")
                                .append("\n");
                        } catch (Exception ex) {
                            methodsLog.append("  - ").append(m.getName())
                                .append("() -> ").append(m.getReturnType().getSimpleName())
                                .append(" (error: ").append(ex.getMessage()).append(")\n");
                        }
                    }
                }
                methodsLog.append("===========================================\n");
                log.info(methodsLog.toString());
                
                // Thử lấy data từ response - có thể có getData() hoặc các getter trực tiếp
                Object dataObj = null;
                try {
                    java.lang.reflect.Method getDataMethod = checkoutResponse.getClass().getMethod("getData");
                    dataObj = getDataMethod.invoke(checkoutResponse);
                    log.info("Found getData() method, dataObj = " + (dataObj != null ? dataObj.getClass().getName() : "null"));
                } catch (NoSuchMethodException e) {
                    // Không có getData(), thử lấy trực tiếp từ response
                    log.info("Không có getData(), lấy trực tiếp từ response");
                    dataObj = checkoutResponse;
                }
                
                if (dataObj != null) {
                    // Lấy paymentLinkId - thử nhiều tên method khác nhau
                    String[] idMethodNames = {"getId", "getPaymentLinkId", "getLinkId", "getPaymentRequestId"};
                    for (String methodName : idMethodNames) {
                        try {
                            java.lang.reflect.Method getIdMethod = dataObj.getClass().getMethod(methodName);
                            Object idObj = getIdMethod.invoke(dataObj);
                            if (idObj != null) {
                                paymentLink.setPaymentLinkId(String.valueOf(idObj));
                                log.info("Lấy được paymentLinkId từ " + methodName + ": " + idObj);
                                break;
                            }
                        } catch (Exception e) {
                            // Thử method tiếp theo
                        }
                    }
                    
                    // Lấy checkoutUrl
                    String[] urlMethodNames = {"getCheckoutUrl", "getUrl", "getPaymentUrl", "getLinkUrl"};
                    for (String methodName : urlMethodNames) {
                        try {
                            java.lang.reflect.Method getUrlMethod = dataObj.getClass().getMethod(methodName);
                            Object urlObj = getUrlMethod.invoke(dataObj);
                            if (urlObj != null) {
                                paymentLink.setCheckoutUrl(String.valueOf(urlObj));
                                log.info("Lấy được checkoutUrl từ " + methodName + ": " + urlObj);
                                break;
                            }
                        } catch (Exception e) {
                            // Thử method tiếp theo
                        }
                    }
                    
                    // Lấy qrCode
                    String[] qrMethodNames = {"getQrCode", "getQr", "getQrCodeUrl"};
                    for (String methodName : qrMethodNames) {
                        try {
                            java.lang.reflect.Method getQrMethod = dataObj.getClass().getMethod(methodName);
                            Object qrObj = getQrMethod.invoke(dataObj);
                            if (qrObj != null) {
                                paymentLink.setQrCode(String.valueOf(qrObj));
                                log.info("Lấy được qrCode từ " + methodName + ": " + qrObj);
                                break;
                            }
                        } catch (Exception e) {
                            // Thử method tiếp theo
                        }
                    }
                    
                    // Lấy expiredAt từ response nếu có (PayOS SDK 2.0.0+)
                    String[] expiredMethodNames = {"getExpiredAt", "getExpiresAt", "getExpiredAtEpoch"};
                    boolean expiredAtFound = false;
                    for (String methodName : expiredMethodNames) {
                        try {
                            java.lang.reflect.Method getExpiredAtMethod = dataObj.getClass().getMethod(methodName);
                            Object expiredAtObj = getExpiredAtMethod.invoke(dataObj);
                            if (expiredAtObj != null) {
                                if (expiredAtObj instanceof Long) {
                                    paymentLink.setExpiredAtEpoch((Long) expiredAtObj);
                                } else if (expiredAtObj instanceof Integer) {
                                    paymentLink.setExpiredAtEpoch(((Integer) expiredAtObj).longValue());
                                } else if (expiredAtObj instanceof java.time.Instant) {
                                    paymentLink.setExpiredAtEpoch(((java.time.Instant) expiredAtObj).getEpochSecond());
                                } else if (expiredAtObj instanceof java.time.LocalDateTime) {
                                    paymentLink.setExpiredAtEpoch(((java.time.LocalDateTime) expiredAtObj).atZone(java.time.ZoneId.of("Asia/Ho_Chi_Minh")).toEpochSecond());
                                }
                                log.info("Lấy được expiredAt từ " + methodName + ": " + expiredAtObj);
                                expiredAtFound = true;
                                break;
                            }
                        } catch (Exception e) {
                            // Thử method tiếp theo
                        }
                    }
                    
                    if (!expiredAtFound) {
                        // Nếu không có method getExpiredAt(), tính toán dựa trên thời gian hiện tại + 15 phút
                        log.debug("PaymentLink không có getExpiredAt(), sử dụng thời gian mặc định");
                        paymentLink.setExpiredAtEpoch(java.time.Instant.now().plusSeconds(15 * 60).getEpochSecond());
                    }
                }
                
                // Kiểm tra xem đã lấy được paymentLinkId chưa
                if (paymentLink.getPaymentLinkId() == null || paymentLink.getPaymentLinkId().isEmpty()) {
                    log.error("Không lấy được paymentLinkId từ response! Vui lòng xem log ở trên để kiểm tra các methods có sẵn.");
                    throw new RuntimeException("Không lấy được paymentLinkId từ PayOS response");
                }
                
            } catch (RuntimeException e) {
                throw e;
            } catch (Exception e) {
                log.error("Lỗi khi lấy dữ liệu từ CreatePaymentLinkResponse: " + e.getMessage(), e);
                // Fallback: sử dụng thời gian mặc định
                if (paymentLink.getExpiredAtEpoch() == null) {
                    paymentLink.setExpiredAtEpoch(java.time.Instant.now().plusSeconds(15 * 60).getEpochSecond());
                }
                // Nếu không có paymentLinkId, không thể tiếp tục
                if (paymentLink.getPaymentLinkId() == null || paymentLink.getPaymentLinkId().isEmpty()) {
                    throw new RuntimeException("Không lấy được paymentLinkId từ PayOS response: " + e.getMessage(), e);
                }
            }
            paymentLink.setStatus(PaymentLink.Status.PENDING);
            
            paymentLink = paymentLinkRepository.save(paymentLink);

            return paymentLink;

        } catch (Exception e) {
            log.error("Failed to create PayOS payment link: ", e);
            throw new RuntimeException("Failed to create payment link: " + e.getMessage(), e);
        }
    }

    @Transactional
    public PaymentLink createPaymentLinkFromBooking(Long buyerId, Long bookingId, String returnUrl, String cancelUrl) {
        // Lấy thông tin Booking
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new RuntimeException("Booking not found: " + bookingId));

        // Tạo request tự động
        CreatePaymentLinkRequest req = new CreatePaymentLinkRequest();
        req.setBookingId(bookingId);
        req.setAmount(booking.getTotalAmount());
        req.setDescription(buildDescription(bookingId, false));
        req.setReturnUrl(returnUrl);
        req.setCancelUrl(cancelUrl);

        return createPaymentLink(buyerId, req);
    }

    // Create payment link with override amount and attach voucher metadata
    @Transactional
    public PaymentLink createPaymentLinkWithVoucher(Long buyerId, Long bookingId, String returnUrl, String cancelUrl,
                                                    java.math.BigDecimal amountOverride, String voucherCode, Integer discountPercent) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new RuntimeException("Booking not found: " + bookingId));

        CreatePaymentLinkRequest req = new CreatePaymentLinkRequest();
        req.setBookingId(bookingId);
        req.setAmount(amountOverride != null ? amountOverride : booking.getTotalAmount());
        req.setDescription(buildDescription(bookingId, voucherCode != null));
        req.setReturnUrl(returnUrl);
        req.setCancelUrl(cancelUrl);

        PaymentLink link = createPaymentLink(buyerId, req);

        // Gắn metadata voucher vào Payment để xử lý ở webhook (không trừ số lượng trước)
        Payment payment = paymentRepository.findByBookingId(bookingId).orElse(null);
        if (payment != null && voucherCode != null && !voucherCode.isBlank()) {
            try {
                Map<String, Object> meta = Map.of(
                        "voucherCode", voucherCode,
                        "discountPercent", discountPercent != null ? discountPercent : 0
                );
                payment.setMetadata(objectMapper.writeValueAsString(meta));
                paymentRepository.save(payment);
            } catch (Exception ignored) {}
        }

        return link;
    }

    @Transactional
    public void handleWebhook(String signature, String payload) {
        PayosWebhookLog webhookLog = null;
        Long bookingId = null;
        
        try {
            // Log webhook
            webhookLog = new PayosWebhookLog();
            webhookLog.setSignature(signature);
            webhookLog.setPayloadJson(payload);
            webhookLog.setEventType("PAYMENT_UPDATE");
            webhookLog.setProcessed(false);
            webhookLog = payosWebhookLogRepository.save(webhookLog);

            // Parse webhook payload using ObjectMapper
            Map<String, Object> webhookData = objectMapper.readValue(payload, Map.class);
            String code = String.valueOf(webhookData.get("code"));
            String desc = String.valueOf(webhookData.get("desc"));
            Map<String, Object> data = (Map<String, Object>) webhookData.get("data");
            
            if (data == null) {
                throw new RuntimeException("Webhook data is null");
            }

            Long orderCode = Long.valueOf(String.valueOf(data.get("orderCode")));
            String status = String.valueOf(data.get("status"));

            log.info("Processing webhook - orderCode: {}, status: {}, code: {}, desc: {}", 
                    orderCode, status, code, desc);

            // Tìm PaymentLink theo orderCode
            PaymentLink paymentLink = paymentLinkRepository.findByOrderCode(orderCode)
                    .orElseThrow(() -> new RuntimeException("PaymentLink not found for orderCode: " + orderCode));

            // Lấy Payment từ paymentId
            Payment payment = paymentRepository.findById(paymentLink.getPaymentId())
                    .orElseThrow(() -> new RuntimeException("Payment not found: " + paymentLink.getPaymentId()));
            
            bookingId = payment.getBookingId();
            webhookLog.setPaymentId(paymentLink.getPaymentId());
            webhookLog.setOrderCode(orderCode);
            webhookLog.setPaymentLinkId(paymentLink.getPaymentLinkId());

            // Cập nhật status của PaymentLink
            switch (status) {
                case "PAID":
                    paymentLink.setStatus(PaymentLink.Status.PAID);
                    break;
                case "CANCELLED":
                    paymentLink.setStatus(PaymentLink.Status.CANCELLED);
                    break;
                case "EXPIRED":
                    paymentLink.setStatus(PaymentLink.Status.EXPIRED);
                    break;
                default:
                    paymentLink.setStatus(PaymentLink.Status.PENDING);
            }
            paymentLinkRepository.save(paymentLink);

            // Cập nhật status của Payment (đã lấy ở trên)
            switch (status) {
                case "PAID":
                    payment.setStatus(Payment.Status.SUCCESS);
                    payment.setPaidAmount(payment.getAmount());
                    if (data.get("transactionDateTime") != null) {
                        payment.setProviderTxnId(String.valueOf(data.get("transactionDateTime")));
                    }
                    // Cập nhật Booking status thành CONFIRMED
                    updateBookingStatus(payment.getBookingId(), Booking.BookingStatus.CONFIRMED);
                    
                    // Cập nhật tất cả ghế từ HELD sang BOOKED khi thanh toán thành công
                    updateSeatsToBooked(payment.getBookingId());
                    
                    // Nếu có voucher trong metadata, tiêu thụ (increase used_count và ghi redemption)
                    try {
                        if (payment.getMetadata() != null && !payment.getMetadata().isBlank()) {
                            Map<String, Object> meta = objectMapper.readValue(payment.getMetadata(), Map.class);
                            String voucherCode = (String) meta.get("voucherCode");
                            Integer discountPercent = null;
                            try { discountPercent = Integer.valueOf(String.valueOf(meta.get("discountPercent"))); } catch (Exception ignore) {}
                            if (voucherCode != null && !voucherCode.isBlank()) {
                                // Lazy inject repositories via context (added as fields)
                                consumeVoucherOnSuccess(voucherCode, payment.getBookingId(), payment.getBuyerId(), discountPercent);
                            }
                        }
                    } catch (Exception e) {
                        log.error("Failed to consume voucher for booking {}: {}", payment.getBookingId(), e.getMessage());
                    }
                    
                    // Gửi email xác nhận đặt vé
                    try {
                        emailService.sendBookingConfirmationEmail(payment.getBookingId());
                        log.info("Booking confirmation email sent successfully for booking {}", payment.getBookingId());
                    } catch (Exception e) {
                        log.error("Failed to send booking confirmation email for booking {}: ", payment.getBookingId(), e);
                        // Không throw exception để không ảnh hưởng đến xử lý webhook
                    }
                    
                    break;
                case "CANCELLED":
                    payment.setStatus(Payment.Status.CANCELLED);
                    break;
                case "EXPIRED":
                    payment.setStatus(Payment.Status.FAILED);
                    break;
                default:
                    payment.setStatus(Payment.Status.PENDING);
            }
            paymentRepository.save(payment);

            // Mark webhook as processed
            if (webhookLog != null) {
                webhookLog.setProcessed(true);
                payosWebhookLogRepository.save(webhookLog);
            }

            log.info("Webhook processed successfully for orderCode: {}, bookingId: {}", orderCode, bookingId);

        } catch (Exception e) {
            log.error("Error processing webhook for bookingId {}: ", bookingId, e);
            
            // Update webhook log with error
            if (webhookLog != null) {
                webhookLog.setProcessed(false);
                webhookLog.setErrorMessage(e.getMessage() != null ? 
                    e.getMessage().substring(0, Math.min(e.getMessage().length(), 1000)) : "Unknown error");
                payosWebhookLogRepository.save(webhookLog);
            }
            
            throw new RuntimeException("Failed to process webhook: " + e.getMessage(), e);
        }
    }

    // Helper: mark voucher used when payment success
    @Autowired(required = false)
    private com.finalproject.cinema.repository.VoucherRepository voucherRepository;
    @Autowired(required = false)
    private com.finalproject.cinema.repository.VoucherRedemptionRepository voucherRedemptionRepository;

    private void consumeVoucherOnSuccess(String code, Long bookingId, Long userId, Integer discountPercent) {
        if (voucherRepository == null || voucherRedemptionRepository == null) return;
        voucherRepository.lockByCode(code).ifPresent(v -> {
            if (v.getUsedCount() < v.getQuantity()) {
                v.setUsedCount(v.getUsedCount() + 1);
                voucherRepository.save(v);
                com.finalproject.cinema.entity.VoucherRedemption red = new com.finalproject.cinema.entity.VoucherRedemption();
                red.setVoucher(v);
                red.setBookingId(bookingId);
                red.setUserId(userId);
                red.setDiscountPercent(discountPercent != null ? discountPercent : v.getDiscountPercent());
                voucherRedemptionRepository.save(red);
            }
        });
    }

    private void updateBookingStatus(Long bookingId, Booking.BookingStatus status) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new RuntimeException("Booking not found: " + bookingId));
        booking.setStatus(status);
        bookingRepository.save(booking);
        log.info("Updated booking {} status to {}", bookingId, status);
    }
    
    // ============= CONFIRM PAYMENT (Called from frontend after successful payment) =============
    @Transactional
    public void confirmPayment(Long bookingId) {
        try {
            log.info("Confirming payment for booking: {}", bookingId);
            
            // 1. Tìm Booking trước để check status
            Booking booking = bookingRepository.findById(bookingId)
                    .orElseThrow(() -> new RuntimeException("Booking not found: " + bookingId));
            
            // Nếu đã CONFIRMED rồi, không làm gì cả (idempotent)
            if (booking.getStatus() == Booking.BookingStatus.CONFIRMED) {
                log.info("Booking {} already confirmed, skipping", bookingId);
                return;
            }
            
            // 2. Tìm Payment theo bookingId
            Payment payment = paymentRepository.findByBookingId(bookingId)
                    .orElseThrow(() -> new RuntimeException("Payment not found for bookingId: " + bookingId));
            
            // Nếu payment đã SUCCESS rồi, chỉ update booking status
            boolean paymentAlreadySuccess = payment.getStatus() == Payment.Status.SUCCESS;
            
            if (!paymentAlreadySuccess) {
                // 3. Cập nhật Payment status thành SUCCESS
                payment.setStatus(Payment.Status.SUCCESS);
                payment.setPaidAmount(payment.getAmount());
                paymentRepository.save(payment);
                log.info("Updated payment {} status to SUCCESS", payment.getId());

                // Consume voucher if metadata exists (fallback in case webhook not reached)
                try {
                    if (payment.getMetadata() != null && !payment.getMetadata().isBlank()) {
                        Map<String, Object> meta = objectMapper.readValue(payment.getMetadata(), Map.class);
                        String voucherCode = (String) meta.get("voucherCode");
                        Integer discountPercent = null;
                        try { discountPercent = Integer.valueOf(String.valueOf(meta.get("discountPercent"))); } catch (Exception ignore) {}
                        if (voucherCode != null && !voucherCode.isBlank()) {
                            consumeVoucherOnSuccess(voucherCode, payment.getBookingId(), payment.getBuyerId(), discountPercent);
                        }
                    }
                } catch (Exception e) {
                    log.error("Failed to consume voucher in confirmPayment for booking {}: {}", bookingId, e.getMessage());
                }
            } else {
                log.info("Payment {} already SUCCESS, skipping payment update", payment.getId());
            }
            
            // 4. Cập nhật Booking status thành CONFIRMED
            booking.setStatus(Booking.BookingStatus.CONFIRMED);
            bookingRepository.save(booking);
            log.info("Updated booking {} status to CONFIRMED", bookingId);
            
            // 4.5. Cập nhật tất cả ghế từ HELD sang BOOKED khi thanh toán thành công
            updateSeatsToBooked(bookingId);
            
            // 5. Cập nhật PaymentLink status thành PAID (nếu có)
            try {
                Optional<PaymentLink> paymentLinkOpt = paymentLinkRepository.findByPaymentId(payment.getId());
                if (paymentLinkOpt.isPresent()) {
                    PaymentLink paymentLink = paymentLinkOpt.get();
                    if (paymentLink.getStatus() != PaymentLink.Status.PAID) {
                        paymentLink.setStatus(PaymentLink.Status.PAID);
                        paymentLinkRepository.save(paymentLink);
                        log.info("Updated paymentLink {} status to PAID", paymentLink.getPaymentLinkId());
                    }
                }
            } catch (Exception e) {
                log.warn("Failed to update PaymentLink status: ", e);
                // Không fail toàn bộ quá trình nếu không update được PaymentLink
            }
            
            // 6. Gửi email xác nhận đặt vé (chỉ gửi 1 lần)
            try {
                emailService.sendBookingConfirmationEmail(bookingId);
                log.info("Booking confirmation email sent successfully for booking {}", bookingId);
            } catch (Exception e) {
                log.error("Failed to send booking confirmation email for booking {}: ", bookingId, e);
                // Không throw exception để không ảnh hưởng đến quá trình confirm
            }
            
        } catch (Exception e) {
            log.error("Error confirming payment for booking {}: ", bookingId, e);
            throw new RuntimeException("Failed to confirm payment: " + e.getMessage(), e);
        }
    }

    /**
     * Cập nhật tất cả ghế từ HELD sang BOOKED khi thanh toán thành công
     */
    private void updateSeatsToBooked(Long bookingId) {
        try {
            List<BookingItem> bookingItems = bookingItemRepository.findByBookingBookingId(bookingId);
            for (BookingItem item : bookingItems) {
                ShowtimeSeat showtimeSeat = item.getShowtimeSeat();
                if (showtimeSeat != null && showtimeSeat.getStatus() == ShowtimeSeat.SeatStatus.HELD) {
                    showtimeSeat.setStatus(ShowtimeSeat.SeatStatus.BOOKED);
                    showtimeSeatRepository.save(showtimeSeat);
                    log.info("Updated ShowtimeSeat {} status from HELD to BOOKED", showtimeSeat.getShowtimeSeatId());
                }
            }
        } catch (Exception e) {
            log.error("Error updating seats to BOOKED for booking {}: ", bookingId, e);
            // Không throw exception để không ảnh hưởng đến quá trình confirm payment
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
