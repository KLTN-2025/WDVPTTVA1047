package com.finalproject.cinema.service;

import com.finalproject.cinema.dto.request.BookingRequest;
import com.finalproject.cinema.dto.response.ApiResponse;
import com.finalproject.cinema.dto.response.BookingResponse;
import com.finalproject.cinema.dto.response.SeatMatrixResponse;
import com.finalproject.cinema.dto.response.SeatRowResponse;
import com.finalproject.cinema.dto.response.SeatInfoResponse;
import com.finalproject.cinema.dto.response.ShowtimeWithRoomResponse;
import com.finalproject.cinema.entity.*;
import com.finalproject.cinema.repository.*;
import com.finalproject.cinema.mapper.BookingMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import lombok.extern.slf4j.Slf4j;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.time.ZonedDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
@Slf4j
public class BookingService {

    @Autowired
    private ShowtimeRepository showtimeRepository;


    @Autowired
    private SeatRepository seatRepository;

    @Autowired
    private ShowtimeSeatRepository showtimeSeatRepository;

    @Autowired
    private BookingRepository bookingRepository;

    @Autowired
    private BookingItemRepository bookingItemRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private BookingMapper bookingMapper;

    @Autowired
    private PaymentService paymentService;

    // ============= GET SHOWTIMES BY MOVIE =============
    public ResponseEntity<ApiResponse> getShowtimesByMovie(Long movieId) {
        try {
            // Filter chỉ lấy showtimes trong tương lai (sử dụng timezone Việt Nam)
            // DB lưu datetime theo Vietnam timezone (sau khi đổi serverTimezone)
            ZoneId vietnamZone = ZoneId.of("Asia/Ho_Chi_Minh");
            LocalDateTime nowVietnam = ZonedDateTime.now(vietnamZone).toLocalDateTime();
            
            // Sử dụng repository method để filter ở DB level (hiệu quả hơn)
            // Chỉ lấy showtimes có startTime > now (Vietnam time)
            List<Showtime> showtimes = showtimeRepository.findByMovieMovieIdAndStartTimeAfter(movieId, nowVietnam);
            
            log.info("MovieId: {}, Found {} future showtimes (startTime > {})", movieId, showtimes.size(), nowVietnam);
            
            // Chỉ trả về showtimes trong tương lai (startTime > now)
            // Không trả về showtimes đã qua hoặc đang diễn ra
            List<ShowtimeWithRoomResponse> showtimeResponses = showtimes.stream()
                    .map(this::convertToShowtimeWithRoomResponse)
                    .collect(Collectors.toList());
            
            return ResponseEntity.ok(new ApiResponse("Lấy danh sách suất chiếu thành công", showtimeResponses));
            
        } catch (Exception e) {
            log.error("Error getting showtimes by movie: ", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(new ApiResponse("Lỗi khi lấy danh sách suất chiếu: " + e.getMessage(), null));
        }
    }


    // ============= GET SEAT MATRIX =============
    public ResponseEntity<ApiResponse> getSeatMatrix(Long showtimeId) {
        try {
            Optional<Showtime> showtimeOpt = showtimeRepository.findById(showtimeId);
            if (!showtimeOpt.isPresent()) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(new ApiResponse("Không tìm thấy suất chiếu", null));
            }

            Showtime showtime = showtimeOpt.get();
            Long roomId = showtime.getRoom().getRoomId();

            // Lấy tất cả ghế trong phòng, sắp xếp theo row và col
            List<Seat> seats = seatRepository.findByRoomRoomIdOrderByRowIndexAscColIndexAsc(roomId);
            
            // Lấy trạng thái ghế trong suất chiếu
            List<ShowtimeSeat> showtimeSeats = showtimeSeatRepository.findByShowtimeShowtimeId(showtimeId);
            Map<Long, ShowtimeSeat> seatStatusMap = showtimeSeats.stream()
                    .collect(Collectors.toMap(ss -> ss.getSeat().getSeatId(), ss -> ss));

            // Nhóm ghế theo row
            Map<Integer, List<Seat>> seatsByRow = seats.stream()
                    .collect(Collectors.groupingBy(Seat::getRowIndex));

            List<SeatRowResponse> seatRows = new ArrayList<>();
            for (Map.Entry<Integer, List<Seat>> entry : seatsByRow.entrySet()) {
                Integer rowIndex = entry.getKey();
                List<Seat> rowSeats = entry.getValue();
                
                List<SeatInfoResponse> seatInfos = rowSeats.stream()
                        .map(seat -> {
                            ShowtimeSeat showtimeSeat = seatStatusMap.get(seat.getSeatId());
                            SeatInfoResponse seatInfo = new SeatInfoResponse();
                            seatInfo.setSeatId(seat.getSeatId());
                            seatInfo.setColIndex(seat.getColIndex());
                            seatInfo.setSeatTypeName(seat.getSeatType().getName());
                            seatInfo.setSeatTypeId(seat.getSeatType().getSeatTypeId());
                            
                            // Xác định ghế bên cạnh cho ghế đôi (seatTypeId = 3)
                            if (seat.getSeatType().getSeatTypeId().equals(3L)) {
                                Long coupleSeatId = findCoupleSeatId(seat, showtime.getRoom().getRoomId());
                                seatInfo.setCoupleSeatId(coupleSeatId);
                            }
                            
                            // Luôn tính lại giá theo công thức: basePrice * priceModifier (VND làm tròn đến đơn vị)
                            java.math.BigDecimal modifier = seat.getSeatType() != null && seat.getSeatType().getPriceModifier() != null
                                    ? seat.getSeatType().getPriceModifier()
                                    : java.math.BigDecimal.ONE;
                            java.math.BigDecimal computedPrice = showtime.getBasePrice()
                                    .multiply(modifier)
                                    .setScale(0, java.math.RoundingMode.HALF_UP);

                            if (showtimeSeat != null) {
                                // ShowtimeSeat tồn tại - kiểm tra BookingItem và Booking status
                                seatInfo.setPrice(computedPrice);
                                
                                // Kiểm tra xem ghế có BookingItem và Booking status
                                BookingItem bookingItem = showtimeSeat.getBookingItem();
                                boolean isSeatAvailable = false;
                                
                                if (bookingItem != null) {
                                    Booking booking = bookingItem.getBooking();
                                    if (booking != null) {
                                        // Nếu booking bị CANCELLED → ghế phải là AVAILABLE
                                        if (booking.getStatus() == Booking.BookingStatus.CANCELLED) {
                                            isSeatAvailable = true;
                                        } 
                                        // Nếu booking là PENDING_PAYMENT và đã quá 15 phút → coi như AVAILABLE
                                        else if (booking.getStatus() == Booking.BookingStatus.PENDING_PAYMENT) {
                                            LocalDateTime bookingCreatedAt = booking.getCreatedAt();
                                            if (bookingCreatedAt != null) {
                                                LocalDateTime now = LocalDateTime.now();
                                                long minutesSinceCreated = java.time.Duration.between(bookingCreatedAt, now).toMinutes();
                                                // Booking PENDING_PAYMENT quá 15 phút → coi như hết hạn, ghế AVAILABLE
                                                if (minutesSinceCreated > 15) {
                                                    isSeatAvailable = true;
                                                    log.debug("Booking {} is PENDING_PAYMENT but expired ({} minutes old), seat is AVAILABLE", 
                                                            booking.getBookingId(), minutesSinceCreated);
                                                }
                                            }
                                        }
                                    }
                                }
                                
                                // Logic:
                                // - Nếu booking bị CANCELLED hoặc PENDING_PAYMENT đã quá hạn → ghế AVAILABLE
                                // - Ngược lại → trả về status từ DB (HELD, BOOKED, AVAILABLE, BLOCKED)
                                if (isSeatAvailable) {
                                    seatInfo.setStatus("AVAILABLE");
                                    seatInfo.setSelectable(true);
                                } else {
                                    seatInfo.setStatus(showtimeSeat.getStatus().name());
                                    seatInfo.setSelectable(showtimeSeat.getStatus() == ShowtimeSeat.SeatStatus.AVAILABLE);
                                }
                            } else {
                                // ShowtimeSeat chưa tồn tại - status là AVAILABLE
                                seatInfo.setPrice(computedPrice);
                                seatInfo.setStatus("AVAILABLE");
                                seatInfo.setSelectable(true);
                            }
                            
                            return seatInfo;
                        })
                        .collect(Collectors.toList());
                
                SeatRowResponse seatRow = new SeatRowResponse();
                seatRow.setRowIndex(rowIndex);
                seatRow.setSeats(seatInfos);
                seatRows.add(seatRow);
            }

            SeatMatrixResponse response = new SeatMatrixResponse();
            response.setShowtimeId(showtimeId);
            response.setRoomId(roomId);
            response.setRoomName(showtime.getRoom().getRoomName());
            response.setSeatRows(seatRows);

            return ResponseEntity.ok(new ApiResponse("Lấy ma trận ghế thành công", response));
            
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(new ApiResponse("Lỗi khi lấy ma trận ghế: " + e.getMessage(), null));
        }
    }

    // ============= CREATE BOOKING =============

    public ResponseEntity<ApiResponse> createBooking(Long userId, BookingRequest bookingRequest) {
        try {
            log.info("Creating booking for user {} with showtimeId: {} and seatIDs: {}", 
                    userId, bookingRequest.getShowTimeId(), bookingRequest.getSeatIDs());
            
            // 1) Kiểm tra user tồn tại
            Optional<User> userOpt = userRepository.findById(userId);
            if (!userOpt.isPresent()) {
                log.warn("User not found: {}", userId);
                throw new RuntimeException("Không tìm thấy người dùng");
            }

            // 2) Kiểm tra showtime tồn tại
            Optional<Showtime> showtimeOpt = showtimeRepository.findById(bookingRequest.getShowTimeId());
            if (!showtimeOpt.isPresent()) {
                log.warn("Showtime not found: {}", bookingRequest.getShowTimeId());
                throw new RuntimeException("Không tìm thấy suất chiếu với ID: " + bookingRequest.getShowTimeId());
            }
            Showtime showtime = showtimeOpt.get();

            // 3) Kiểm tra và validate tất cả ghế trước khi tạo booking
            for (Long seatId : bookingRequest.getSeatIDs()) {
                ShowtimeSeat existingShowtimeSeat = showtimeSeatRepository.findByShowtimeShowtimeIdAndSeatSeatId(
                        bookingRequest.getShowTimeId(), seatId);
                
                if (existingShowtimeSeat != null) {
                    // Kiểm tra xem ShowtimeSeat đã có BookingItem chưa
                    List<BookingItem> existingBookingItems = bookingItemRepository.findByShowtimeSeatShowtimeSeatId(
                            existingShowtimeSeat.getShowtimeSeatId());
                    
                    // Kiểm tra từng BookingItem xem có booking hợp lệ không
                    boolean hasValidBooking = false;
                    for (BookingItem item : existingBookingItems) {
                        Booking booking = item.getBooking();
                        if (booking != null) {
                            // Nếu booking CANCELLED → không hợp lệ, có thể đặt lại
                            if (booking.getStatus() == Booking.BookingStatus.CANCELLED) {
                                continue; // Bỏ qua booking CANCELLED
                            }
                            // Nếu booking PENDING_PAYMENT và đã quá 15 phút → không hợp lệ, có thể đặt lại
                            else if (booking.getStatus() == Booking.BookingStatus.PENDING_PAYMENT) {
                                LocalDateTime bookingCreatedAt = booking.getCreatedAt();
                                if (bookingCreatedAt != null) {
                                    LocalDateTime now = LocalDateTime.now();
                                    long minutesSinceCreated = java.time.Duration.between(bookingCreatedAt, now).toMinutes();
                                    if (minutesSinceCreated > 15) {
                                        log.info("Booking {} is PENDING_PAYMENT but expired ({} minutes old), allowing new booking", 
                                                booking.getBookingId(), minutesSinceCreated);
                                        continue; // Bỏ qua booking đã quá hạn
                                    }
                                }
                            }
                            // Booking hợp lệ (CONFIRMED, hoặc PENDING_PAYMENT chưa quá hạn)
                            hasValidBooking = true;
                            log.warn("ShowtimeSeat {} has valid booking {} with status {}", 
                                    existingShowtimeSeat.getShowtimeSeatId(), booking.getBookingId(), booking.getStatus());
                            break;
                        }
                    }
                    
                    if (hasValidBooking) {
                        throw new RuntimeException("Ghế đã được đặt bởi người khác");
                    }
                    
                    // Nếu có BookingItem nhưng booking không hợp lệ, cần xóa BookingItem và reset status
                    if (!existingBookingItems.isEmpty()) {
                        log.info("ShowtimeSeat {} has invalid booking items, cleaning up...", existingShowtimeSeat.getShowtimeSeatId());
                        boolean deletedAny = false;
                        for (BookingItem item : existingBookingItems) {
                            Booking booking = item.getBooking();
                            if (booking != null && 
                                (booking.getStatus() == Booking.BookingStatus.CANCELLED ||
                                 (booking.getStatus() == Booking.BookingStatus.PENDING_PAYMENT && 
                                  booking.getCreatedAt() != null &&
                                  java.time.Duration.between(booking.getCreatedAt(), LocalDateTime.now()).toMinutes() > 15))) {
                                // Xóa BookingItem và reset relationship
                                existingShowtimeSeat.setBookingItem(null);
                                bookingItemRepository.delete(item);
                                bookingItemRepository.flush(); // Flush để đảm bảo xóa ngay
                                deletedAny = true;
                                log.info("Deleted invalid BookingItem {} for expired/cancelled booking {}", 
                                        item.getItemId(), booking.getBookingId());
                            }
                        }
                        // Reset status về AVAILABLE nếu đã xóa BookingItem
                        if (deletedAny) {
                            existingShowtimeSeat.setStatus(ShowtimeSeat.SeatStatus.AVAILABLE);
                            existingShowtimeSeat = showtimeSeatRepository.save(existingShowtimeSeat);
                            showtimeSeatRepository.flush(); // Flush để đảm bảo cập nhật ngay
                            log.info("Reset ShowtimeSeat {} status to AVAILABLE after cleanup", existingShowtimeSeat.getShowtimeSeatId());
                        }
                    }
                    
                    // Nếu ShowtimeSeat tồn tại nhưng status không phải AVAILABLE → không cho phép
                    if (existingShowtimeSeat.getStatus() != ShowtimeSeat.SeatStatus.AVAILABLE) {
                        log.warn("ShowtimeSeat {} is not available. Status: {}", 
                                existingShowtimeSeat.getShowtimeSeatId(), existingShowtimeSeat.getStatus());
                        throw new RuntimeException("Ghế không khả dụng (đã được đặt hoặc bị chặn)");
                    }
                }
                
                // Kiểm tra Seat có tồn tại không
                Optional<Seat> seatOpt = seatRepository.findById(seatId);
                if (!seatOpt.isPresent()) {
                    log.warn("Seat not found: {}", seatId);
                    throw new RuntimeException("Không tìm thấy ghế với ID: " + seatId);
                }
                
                Seat seat = seatOpt.get();
                if (seat.getSeatType() == null || seat.getSeatType().getPriceModifier() == null) {
                    log.warn("Seat {} does not have valid seatType", seatId);
                    throw new RuntimeException("Ghế không có loại ghế hợp lệ");
                }
            }

            // 4) Tạo booking (save trước để có ID)
            User user = userOpt.get();
            Booking booking = new Booking();
            booking.setUser(user);
            booking.setStatus(Booking.BookingStatus.PENDING_PAYMENT);
            booking.setTotalAmount(BigDecimal.ZERO);
            booking.setBookingItems(new ArrayList<>());
            
            // Lưu booking trước để có bookingId
            Booking savedBooking = bookingRepository.save(booking);
            bookingRepository.flush(); // Flush để đảm bảo booking có ID trước khi tạo BookingItem
            log.info("Booking created with ID: {}", savedBooking.getBookingId());
            
            // 5) Tính tổng tiền và tạo booking items
            BigDecimal totalAmount = BigDecimal.ZERO;
            List<BookingItem> bookingItems = new ArrayList<>();

            for (Long seatId : bookingRequest.getSeatIDs()) {
                // Lấy thông tin Seat (đã validate ở trên)
                Seat seat = seatRepository.findById(seatId).get();
                
                // Lấy hoặc tạo ShowtimeSeat
                ShowtimeSeat showtimeSeat = showtimeSeatRepository.findByShowtimeShowtimeIdAndSeatSeatId(
                        bookingRequest.getShowTimeId(), seatId);
                
                if (showtimeSeat == null) {
                    // Tạo ShowtimeSeat mới với status HELD (sẽ thành BOOKED sau khi tạo BookingItem)
                    showtimeSeat = new ShowtimeSeat();
                    showtimeSeat.setShowtime(showtime);
                    showtimeSeat.setSeat(seat);
                    showtimeSeat.setStatus(ShowtimeSeat.SeatStatus.HELD);
                    
                    // Tính giá: basePrice * priceModifier (hệ số nhân)
                    BigDecimal priceModifier = seat.getSeatType() != null && seat.getSeatType().getPriceModifier() != null
                            ? seat.getSeatType().getPriceModifier()
                            : BigDecimal.ONE;
                    BigDecimal basePrice = showtime.getBasePrice();
                    BigDecimal finalPrice = basePrice
                            .multiply(priceModifier)
                            .setScale(0, java.math.RoundingMode.HALF_UP);
                    showtimeSeat.setPrice(finalPrice);
                
                    // Save ShowtimeSeat mới
                    showtimeSeat = showtimeSeatRepository.save(showtimeSeat);
                    showtimeSeatRepository.flush(); // Flush để có ID ngay
                    log.info("Created new ShowtimeSeat: {} for seat: {} in showtime: {}", 
                            showtimeSeat.getShowtimeSeatId(), seatId, bookingRequest.getShowTimeId());
                } else {
                    // ShowtimeSeat đã tồn tại - cập nhật status thành HELD
                    showtimeSeat.setStatus(ShowtimeSeat.SeatStatus.HELD);
                    showtimeSeat = showtimeSeatRepository.save(showtimeSeat);
                    log.info("Updated ShowtimeSeat: {} status to HELD for seat: {}", 
                            showtimeSeat.getShowtimeSeatId(), seatId);
                }
                
                // Tạo BookingItem
                BookingItem bookingItem = new BookingItem();
                bookingItem.setBooking(savedBooking);
                bookingItem.setShowtimeSeat(showtimeSeat);
                bookingItem.setPrice(showtimeSeat.getPrice());
                bookingItem.setStatus(BookingItem.BookingItemStatus.ISSUED);
                
                // Save BookingItem - không cần set bidirectional vì đã có cascade
                BookingItem savedBookingItem = bookingItemRepository.save(bookingItem);
                bookingItemRepository.flush(); // Flush để có ID ngay
                
                // Giữ status HELD - chỉ chuyển sang BOOKED khi thanh toán thành công
                // showtimeSeat đã được set HELD ở trên, không cần cập nhật lại
                
                bookingItems.add(savedBookingItem);
                totalAmount = totalAmount.add(showtimeSeat.getPrice());
                
                log.info("Created BookingItem: {} for ShowtimeSeat: {}", 
                        savedBookingItem.getItemId(), showtimeSeat.getShowtimeSeatId());
            }

            // 6) Cập nhật totalAmount và bookingItems của booking
            savedBooking.setTotalAmount(totalAmount);
            savedBooking.setBookingItems(bookingItems);
            Booking finalBooking = bookingRepository.save(savedBooking);
            
            log.info("Booking {} created successfully with total amount: {} and {} items", 
                    finalBooking.getBookingId(), totalAmount, bookingItems.size());
            
            // 7) Convert to response (refresh để load relationships)
            bookingRepository.flush(); // Đảm bảo tất cả changes được flush
            BookingResponse bookingResponse = bookingMapper.toDTO(finalBooking);

            // 8) Tạo PaymentLink từ PayOS và set checkoutUrl
            try {
                String baseUrl = "http://localhost:5173"; // TODO: Lấy từ config
                String returnUrl = baseUrl + "/payment/success?bookingId=" + finalBooking.getBookingId();
                String cancelUrl = baseUrl + "/payment/cancel?bookingId=" + finalBooking.getBookingId();
                
                PaymentLink paymentLink = paymentService.createPaymentLinkFromBooking(
                    userId, 
                    finalBooking.getBookingId(), 
                    returnUrl, 
                    cancelUrl
                );
                
                bookingResponse.setCheckoutUrl(paymentLink.getCheckoutUrl());
                log.info("PaymentLink created: {}", paymentLink.getCheckoutUrl());
            } catch (Exception e) {
                log.error("Failed to create payment link: ", e);
                // Không fail booking nếu không tạo được payment link
                // Có thể tạo sau hoặc xử lý khác
            }

            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(new ApiResponse("Đặt vé thành công", bookingResponse));

        } catch (RuntimeException e) {
            log.error("Error creating booking: ", e);
            // Transaction sẽ tự động rollback do @Transactional
            // Phân biệt loại lỗi dựa trên message
            String message = e.getMessage();
            HttpStatus status = HttpStatus.INTERNAL_SERVER_ERROR;
            
            if (message != null) {
                if (message.contains("Không tìm thấy người dùng")) {
                    status = HttpStatus.NOT_FOUND;
                } else if (message.contains("Không tìm thấy") || 
                          message.contains("đã được đặt") || 
                          message.contains("không khả dụng") ||
                          message.contains("Không tìm thấy ghế") ||
                          message.contains("không có loại ghế")) {
                    status = HttpStatus.BAD_REQUEST;
                }
            }
            
            return ResponseEntity.status(status)
                    .body(new ApiResponse(message != null ? message : "Lỗi khi tạo booking", null));
        } catch (Exception e) {
            log.error("Unexpected error creating booking: ", e);
            // Transaction sẽ tự động rollback do @Transactional
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(new ApiResponse("Lỗi hệ thống khi tạo booking: " + e.getMessage(), null));
        }
    }


    // ============= GET USER BOOKINGS =============
    public ResponseEntity<ApiResponse> getUserBookings(Long userId) {
        try {
            List<Booking> bookings = bookingRepository.findByUserUserIdOrderByCreatedAtDesc(userId);
            List<BookingResponse> bookingResponses = bookings.stream()
                    .map(bookingMapper::toDTO)
                    .collect(Collectors.toList());

            return ResponseEntity.ok(new ApiResponse("Lấy danh sách đặt vé thành công", bookingResponses));
            
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(new ApiResponse("Lỗi khi lấy danh sách đặt vé: " + e.getMessage(), null));
        }
    }

    // ============= GET BOOKING DETAILS =============
    public ResponseEntity<ApiResponse> getBookingDetails(Long userId, Long bookingId) {
        try {
            Optional<Booking> bookingOpt = bookingRepository.findById(bookingId);
            if (!bookingOpt.isPresent()) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(new ApiResponse("Không tìm thấy đặt vé", null));
            }

            Booking booking = bookingOpt.get();
            if (!booking.getUser().getUserId().equals(userId)) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body(new ApiResponse("Bạn không có quyền xem đặt vé này", null));
            }

            BookingResponse bookingResponse = bookingMapper.toDTO(booking);
            return ResponseEntity.ok(new ApiResponse("Lấy chi tiết đặt vé thành công", bookingResponse));
            
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(new ApiResponse("Lỗi khi lấy chi tiết đặt vé: " + e.getMessage(), null));
        }
    }

    // ============= CANCEL BOOKING =============
    @Transactional
    public ResponseEntity<ApiResponse> cancelBooking(Long userId, Long bookingId) {
        try {
            Optional<Booking> bookingOpt = bookingRepository.findById(bookingId);
            if (!bookingOpt.isPresent()) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(new ApiResponse("Không tìm thấy đặt vé", null));
            }

            Booking booking = bookingOpt.get();
            if (!booking.getUser().getUserId().equals(userId)) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body(new ApiResponse("Bạn không có quyền hủy đặt vé này", null));
            }

            // Kiểm tra trạng thái booking
            if (booking.getStatus() == Booking.BookingStatus.CANCELLED) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                        .body(new ApiResponse("Đặt vé đã được hủy", null));
            }

            // Cập nhật trạng thái ghế về AVAILABLE và xóa relationship 1-1
            List<BookingItem> bookingItems = bookingItemRepository.findByBookingBookingId(bookingId);
            for (BookingItem item : bookingItems) {
                ShowtimeSeat showtimeSeat = item.getShowtimeSeat();
                showtimeSeat.setStatus(ShowtimeSeat.SeatStatus.AVAILABLE);
                showtimeSeat.setBookingItem(null); // Xóa relationship 1-1
                showtimeSeatRepository.save(showtimeSeat);
            }

            // Cập nhật trạng thái booking
            booking.setStatus(Booking.BookingStatus.CANCELLED);
            bookingRepository.save(booking);

            return ResponseEntity.ok(new ApiResponse("Hủy đặt vé thành công", null));
            
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(new ApiResponse("Lỗi khi hủy đặt vé: " + e.getMessage(), null));
        }
    }

    // ============= HELPER METHODS =============
    private ShowtimeWithRoomResponse convertToShowtimeWithRoomResponse(Showtime showtime) {
        ShowtimeWithRoomResponse response = new ShowtimeWithRoomResponse();
        response.setShowtimeId(showtime.getShowtimeId());
        response.setStartTime(showtime.getStartTime());
        response.setEndTime(showtime.getEndTime());
        response.setBasePrice(showtime.getBasePrice());
        response.setRoomId(showtime.getRoom().getRoomId());
        response.setRoomName(showtime.getRoom().getRoomName());
        
        // Tính số ghế còn trống
        List<Seat> allSeats = seatRepository.findByRoomRoomId(showtime.getRoom().getRoomId());
        List<ShowtimeSeat> showtimeSeats = showtimeSeatRepository.findByShowtimeShowtimeId(showtime.getShowtimeId());
        
        long availableSeats = allSeats.stream()
                .mapToLong(seat -> {
                    boolean isAvailable = showtimeSeats.stream()
                            .noneMatch(ss -> ss.getSeat().getSeatId().equals(seat.getSeatId()) 
                                    && ss.getStatus() != ShowtimeSeat.SeatStatus.AVAILABLE);
                    return isAvailable ? 1 : 0;
                })
                .sum();
        
        response.setAvailableSeats(availableSeats);
        response.setTotalSeats((long) allSeats.size());
        
        return response;
    }

    // ============= HELPER METHODS =============
    
    /**
     * Tìm ID của ghế bên cạnh cho ghế đôi
     * Logic: nếu ghế ở vị trí lẻ thì ghế bên cạnh là vị trí chẵn, và ngược lại
     * Dựa trên Seat (ghế vật lý) chứ không phải ShowtimeSeat
     */
    private Long findCoupleSeatId(Seat seat, Long roomId) {
        Integer currentCol = seat.getColIndex();
        Integer rowIndex = seat.getRowIndex();
        
        log.info("Finding couple seat for seat: row={}, col={}, roomId={}", rowIndex, currentCol, roomId);
        
        // Ghế bên cạnh là ghế có colIndex khác 1 đơn vị
        Integer coupleCol;
        if (currentCol % 2 == 1) {
            // Ghế lẻ (1,3,5...) -> ghế chẵn bên cạnh (2,4,6...)
            coupleCol = currentCol + 1;
        } else {
            // Ghế chẵn (2,4,6...) -> ghế lẻ bên cạnh (1,3,5...)
            coupleCol = currentCol - 1;
        }
        
        log.info("Looking for couple seat: row={}, col={}", rowIndex, coupleCol);
        
        Seat coupleSeat = seatRepository.findByRoomRoomIdAndRowIndexAndColIndex(roomId, rowIndex, coupleCol);
        if (coupleSeat != null) {
            log.info("Found couple seat: seatId={}, row={}, col={}", coupleSeat.getSeatId(), rowIndex, coupleCol);
        } else {
            log.warn("No couple seat found at: row={}, col={}, roomId={}", rowIndex, coupleCol, roomId);
        }
        
        return coupleSeat != null ? coupleSeat.getSeatId() : null;
    }
    
}
