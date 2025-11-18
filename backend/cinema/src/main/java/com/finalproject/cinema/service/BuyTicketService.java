package com.finalproject.cinema.service;

import com.finalproject.cinema.dto.request.BookingRequest;
import com.finalproject.cinema.dto.request.ShowtimeRequest;
import com.finalproject.cinema.dto.response.*;
import com.finalproject.cinema.entity.*;
import com.finalproject.cinema.mapper.*;
import com.finalproject.cinema.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.time.ZonedDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class BuyTicketService {
    private final ShowtimeRepository showtimeRepository;
    private final MovieRepository movieRepository;
    private final RoomRepository roomRepository;
    private final SeatRepository seatRepository;
    private final ShowtimeSeatRepository showtimeSeatRepository;
    private final BookingRepository bookingRepository;
    private final SeatTypeRepository seatTypeRepository;
    
    // Mappers
    private final ShowtimeMapper showtimeMapper;
    private final ShowtimeSeatMapper showtimeSeatMapper;
    private final BookingMapper bookingMapper;
    private final RoomMapper roomMapper;
    private final SeatTypeMapper seatTypeMapper;

    @Autowired
    public BuyTicketService(ShowtimeRepository showtimeRepository,
                           MovieRepository movieRepository,
                           RoomRepository roomRepository,
                           SeatRepository seatRepository,
                           ShowtimeSeatRepository showtimeSeatRepository,
                           BookingRepository bookingRepository,
                           SeatTypeRepository seatTypeRepository,
                           ShowtimeMapper showtimeMapper,
                           ShowtimeSeatMapper showtimeSeatMapper,
                           BookingMapper bookingMapper,
                           RoomMapper roomMapper,
                           SeatTypeMapper seatTypeMapper) {
        this.showtimeRepository = showtimeRepository;
        this.movieRepository = movieRepository;
        this.roomRepository = roomRepository;
        this.seatRepository = seatRepository;
        this.showtimeSeatRepository = showtimeSeatRepository;
        this.bookingRepository = bookingRepository;
        this.seatTypeRepository = seatTypeRepository;
        this.showtimeMapper = showtimeMapper;
        this.showtimeSeatMapper = showtimeSeatMapper;
        this.bookingMapper = bookingMapper;
        this.roomMapper = roomMapper;
        this.seatTypeMapper = seatTypeMapper;
    }



    // ========== SHOWTIME QUERIES ==========
    
    public ResponseEntity<ApiResponse> getShowtimesByMovie(Long movieId) {
        // Filter chỉ lấy showtimes trong tương lai (sử dụng timezone Việt Nam)
        // DB lưu datetime theo Vietnam timezone (sau khi đổi serverTimezone)
        ZoneId vietnamZone = ZoneId.of("Asia/Ho_Chi_Minh");
        LocalDateTime nowVietnam = ZonedDateTime.now(vietnamZone).toLocalDateTime();
        
        // Sử dụng repository method để filter ở DB level (hiệu quả hơn)
        // Chỉ lấy showtimes có startTime > now (Vietnam time)
        List<Showtime> showtimes = showtimeRepository.findByMovieMovieIdAndStartTimeAfter(movieId, nowVietnam);
        
        List<ShowtimeResponse> responses = showtimeMapper.toDTOList(showtimes);
        return ResponseEntity.ok(new ApiResponse("Lấy danh sách suất chiếu theo phim thành công", responses));
    }
    
    public ResponseEntity<ApiResponse> getShowtimesByRoom(Long roomId) {
        // Filter chỉ lấy showtimes trong tương lai (sử dụng timezone Việt Nam)
        // DB lưu datetime theo Vietnam timezone (sau khi đổi serverTimezone)
        ZoneId vietnamZone = ZoneId.of("Asia/Ho_Chi_Minh");
        LocalDateTime nowVietnam = ZonedDateTime.now(vietnamZone).toLocalDateTime();
        
        // Sử dụng repository method để filter ở DB level (hiệu quả hơn)
        // Chỉ lấy showtimes có startTime > now (Vietnam time)
        List<Showtime> showtimes = showtimeRepository.findByRoomRoomIdAndStartTimeAfter(roomId, nowVietnam);
        
        List<ShowtimeResponse> responses = showtimeMapper.toDTOList(showtimes);
        return ResponseEntity.ok(new ApiResponse("Lấy danh sách suất chiếu theo phòng thành công", responses));
    }
    
    public ResponseEntity<ApiResponse> getShowtimeById(Long showtimeId) {
        return showtimeRepository.findById(showtimeId)
                .map(showtime -> {
                    ShowtimeResponse response = showtimeMapper.toDTO(showtime);
                    return ResponseEntity.ok(new ApiResponse("Lấy chi tiết suất chiếu thành công", response));
                })
                .orElse(ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(new ApiResponse("Không tìm thấy suất chiếu", null)));
    }
    
    public ResponseEntity<ApiResponse> getShowtimesByDateRange(LocalDateTime startDate, LocalDateTime endDate) {
        // Nếu startDate không được truyền, mặc định là thời điểm hiện tại (Vietnam timezone)
        ZoneId vietnamZone = ZoneId.of("Asia/Ho_Chi_Minh");
        LocalDateTime nowVietnam = ZonedDateTime.now(vietnamZone).toLocalDateTime();
        
        if (startDate == null) {
            startDate = nowVietnam;
        }
        
        // Đảm bảo startDate >= now (chỉ lấy suất chiếu trong tương lai)
        if (startDate.isBefore(nowVietnam)) {
            startDate = nowVietnam;
        }
        
        List<Showtime> showtimes = showtimeRepository.findByDateRange(startDate, endDate);
        List<ShowtimeResponse> responses = showtimeMapper.toDTOList(showtimes);
        return ResponseEntity.ok(new ApiResponse("Lấy danh sách suất chiếu theo khoảng thời gian thành công", responses));
    }

    // ========== SEAT MANAGEMENT ==========
    
    public ResponseEntity<ApiResponse> getShowtimeSeats(Long showtimeId) {
        List<ShowtimeSeat> showtimeSeats = showtimeSeatRepository.findByShowtimeShowtimeId(showtimeId);
        List<ShowtimeSeatResponse> responses = showtimeSeatMapper.toDTOList(showtimeSeats);
        return ResponseEntity.ok(new ApiResponse("Lấy danh sách ghế của suất chiếu thành công", responses));
    }
    
    public ResponseEntity<ApiResponse> getAvailableSeats(Long showtimeId) {
        List<ShowtimeSeat> availableSeats = showtimeSeatRepository.findByShowtimeAndStatus(showtimeId, ShowtimeSeat.SeatStatus.AVAILABLE);
        List<ShowtimeSeatResponse> responses = showtimeSeatMapper.toDTOList(availableSeats);
        return ResponseEntity.ok(new ApiResponse("Lấy danh sách ghế trống thành công", responses));
    }
    
    @Transactional
    public ResponseEntity<ApiResponse> holdSeats(List<Long> seatIds) {
        if (seatIds == null || seatIds.isEmpty()) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(new ApiResponse("Danh sách ghế không được để trống", null));
        }
        
        List<ShowtimeSeat> showtimeSeats = showtimeSeatRepository.findAllById(seatIds);
        if (showtimeSeats.size() != seatIds.size()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(new ApiResponse("Một số ghế không tồn tại", null));
        }
        
        // Check if all seats are available
        boolean allAvailable = showtimeSeats.stream()
                .allMatch(seat -> seat.getStatus() == ShowtimeSeat.SeatStatus.AVAILABLE);
        
        if (!allAvailable) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(new ApiResponse("Một số ghế đã được đặt hoặc không khả dụng", null));
        }
        
        // Update status to HELD
        showtimeSeats.forEach(seat -> seat.setStatus(ShowtimeSeat.SeatStatus.HELD));
        showtimeSeatRepository.saveAll(showtimeSeats);
        
        List<ShowtimeSeatResponse> responses = showtimeSeatMapper.toDTOList(showtimeSeats);
        return ResponseEntity.ok(new ApiResponse("Giữ ghế tạm thời thành công", responses));
    }
    
    @Transactional
    public ResponseEntity<ApiResponse> releaseSeats(List<Long> seatIds) {
        if (seatIds == null || seatIds.isEmpty()) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(new ApiResponse("Danh sách ghế không được để trống", null));
        }
        
        List<ShowtimeSeat> showtimeSeats = showtimeSeatRepository.findAllById(seatIds);
        if (showtimeSeats.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(new ApiResponse("Không tìm thấy ghế", null));
        }
        
        // Update status to AVAILABLE
        showtimeSeats.forEach(seat -> seat.setStatus(ShowtimeSeat.SeatStatus.AVAILABLE));
        showtimeSeatRepository.saveAll(showtimeSeats);
        
        List<ShowtimeSeatResponse> responses = showtimeSeatMapper.toDTOList(showtimeSeats);
        return ResponseEntity.ok(new ApiResponse("Giải phóng ghế thành công", responses));
    }

    // ========== BOOKING MANAGEMENT ==========
    
    @Transactional
    public ResponseEntity<ApiResponse> createBooking(BookingRequest request) {
        // Fix: Use correct getter names matching BookingRequest fields (showTimeId, seatIDs)
        if (request.getShowTimeId() == null || request.getSeatIDs() == null || request.getSeatIDs().isEmpty()) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(new ApiResponse("Thiếu dữ liệu bắt buộc (showTimeId, seatIDs)", null));
        }
        
        // Validate showtime exists
        Optional<Showtime> showtimeOpt = showtimeRepository.findById(request.getShowTimeId());
        if (!showtimeOpt.isPresent()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(new ApiResponse("Không tìm thấy suất chiếu", null));
        }
        
        Showtime showtime = showtimeOpt.get();
        
        // Check if seats exist and are available for this showtime
        List<ShowtimeSeat> showtimeSeats = new ArrayList<>();
        for (Long seatId : request.getSeatIDs()) {
            ShowtimeSeat showtimeSeat = showtimeSeatRepository.findByShowtimeShowtimeIdAndSeatSeatId(
                    request.getShowTimeId(), seatId);
            
            if (showtimeSeat == null) {
                // ShowtimeSeat doesn't exist - create it
                Optional<Seat> seatOpt = seatRepository.findById(seatId);
                if (!seatOpt.isPresent()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                            .body(new ApiResponse("Không tìm thấy ghế với ID: " + seatId, null));
        }
        
                Seat seat = seatOpt.get();
                showtimeSeat = new ShowtimeSeat();
                showtimeSeat.setShowtime(showtime);
                showtimeSeat.setSeat(seat);
                showtimeSeat.setStatus(ShowtimeSeat.SeatStatus.AVAILABLE);
                // Tính giá: basePrice * priceModifier (hệ số nhân)
                BigDecimal priceModifier = seat.getSeatType() != null && seat.getSeatType().getPriceModifier() != null
                        ? seat.getSeatType().getPriceModifier()
                        : BigDecimal.ONE;
                BigDecimal finalPrice = showtime.getBasePrice()
                        .multiply(priceModifier)
                        .setScale(0, java.math.RoundingMode.HALF_UP);
                showtimeSeat.setPrice(finalPrice);
            }
            
            if (showtimeSeat.getStatus() != ShowtimeSeat.SeatStatus.AVAILABLE) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                        .body(new ApiResponse("Ghế " + seatId + " đã được đặt hoặc không khả dụng", null));
            }
            
            showtimeSeats.add(showtimeSeat);
        }
        
        // Create booking - Note: Booking entity no longer has showtime field
        Booking booking = new Booking();
        booking.setStatus(Booking.BookingStatus.PENDING_PAYMENT);
        
        // Calculate total amount and create booking items
        BigDecimal totalAmount = BigDecimal.ZERO;
        List<BookingItem> bookingItems = new ArrayList<>();
        
        for (ShowtimeSeat showtimeSeat : showtimeSeats) {
            // Update seat status to BOOKED
            showtimeSeat.setStatus(ShowtimeSeat.SeatStatus.BOOKED);
            ShowtimeSeat savedShowtimeSeat = showtimeSeatRepository.save(showtimeSeat);
            
            // Create booking item
            BookingItem bookingItem = new BookingItem();
            bookingItem.setBooking(booking);
            bookingItem.setShowtimeSeat(savedShowtimeSeat);
            bookingItem.setPrice(savedShowtimeSeat.getPrice());
            bookingItem.setStatus(BookingItem.BookingItemStatus.ISSUED);
            bookingItems.add(bookingItem);
            
            totalAmount = totalAmount.add(savedShowtimeSeat.getPrice());
        }
        
        booking.setTotalAmount(totalAmount);
        booking.setBookingItems(bookingItems);
        
        Booking savedBooking = bookingRepository.save(booking);
        
        BookingResponse response = bookingMapper.toDTO(savedBooking);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(new ApiResponse("Tạo booking thành công", response));
    }
    
    public ResponseEntity<ApiResponse> getUserBookings(Long userId) {
        List<Booking> bookings = bookingRepository.findByUserUserId(userId);
        List<BookingResponse> responses = bookingMapper.toDTOList(bookings);
        return ResponseEntity.ok(new ApiResponse("Lấy danh sách booking của user thành công", responses));
    }
    
    public ResponseEntity<ApiResponse> getBookingById(Long bookingId) {
        return bookingRepository.findById(bookingId)
                .map(booking -> {
                    BookingResponse response = bookingMapper.toDTO(booking);
                    return ResponseEntity.ok(new ApiResponse("Lấy chi tiết booking thành công", response));
                })
                .orElse(ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(new ApiResponse("Không tìm thấy booking", null)));
    }
    
    @Transactional
    public ResponseEntity<ApiResponse> cancelBooking(Long bookingId) {
        Optional<Booking> bookingOpt = bookingRepository.findById(bookingId);
        if (!bookingOpt.isPresent()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(new ApiResponse("Không tìm thấy booking", null));
        }
        
        Booking booking = bookingOpt.get();
        if (booking.getStatus() != Booking.BookingStatus.PENDING_PAYMENT) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(new ApiResponse("Chỉ có thể hủy booking đang chờ thanh toán", null));
        }
        
        booking.setStatus(Booking.BookingStatus.CANCELLED);
        bookingRepository.save(booking);
        
        // Release seats - Fix: Get showtimeSeats from BookingItems instead of booking.showtime
        if (booking.getBookingItems() != null && !booking.getBookingItems().isEmpty()) {
            List<ShowtimeSeat> showtimeSeats = booking.getBookingItems().stream()
                    .map(BookingItem::getShowtimeSeat)
                    .filter(seat -> seat != null)
                    .collect(Collectors.toList());
            
        showtimeSeats.forEach(seat -> seat.setStatus(ShowtimeSeat.SeatStatus.AVAILABLE));
        showtimeSeatRepository.saveAll(showtimeSeats);
        }
        
        BookingResponse response = bookingMapper.toDTO(booking);
        return ResponseEntity.ok(new ApiResponse("Hủy booking thành công", response));
    }
    
    @Transactional
    public ResponseEntity<ApiResponse> confirmPayment(Long bookingId) {
        Optional<Booking> bookingOpt = bookingRepository.findById(bookingId);
        if (!bookingOpt.isPresent()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(new ApiResponse("Không tìm thấy booking", null));
        }
        
        Booking booking = bookingOpt.get();
        if (booking.getStatus() != Booking.BookingStatus.PENDING_PAYMENT) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(new ApiResponse("Booking không ở trạng thái chờ thanh toán", null));
        }
        
        booking.setStatus(Booking.BookingStatus.CONFIRMED);
        bookingRepository.save(booking);
        
        BookingResponse response = bookingMapper.toDTO(booking);
        return ResponseEntity.ok(new ApiResponse("Xác nhận thanh toán thành công", response));
    }

    // ========== SEARCH & FILTER ==========
    
    public ResponseEntity<ApiResponse> searchShowtimes(String movieName, Long roomId, LocalDateTime startDate, LocalDateTime endDate) {
        // Filter chỉ lấy showtimes trong tương lai (sử dụng timezone Việt Nam)
        ZoneId vietnamZone = ZoneId.of("Asia/Ho_Chi_Minh");
        LocalDateTime nowVietnam = ZonedDateTime.now(vietnamZone).toLocalDateTime();
        
        List<Showtime> showtimes;
        
        if (movieName != null && !movieName.trim().isEmpty()) {
            // Search by movie name
            List<Movie> movies = movieRepository.searchMovies(movieName);
            if (movies.isEmpty()) {
                return ResponseEntity.ok(new ApiResponse("Không tìm thấy phim", List.of()));
            }
            
            List<Long> movieIds = movies.stream().map(Movie::getMovieId).toList();
            showtimes = showtimeRepository.findAll().stream()
                    .filter(s -> movieIds.contains(s.getMovie().getMovieId()))
                    .toList();
        } else {
            showtimes = showtimeRepository.findAll();
        }
        
        // Filter by room if specified
        if (roomId != null) {
            showtimes = showtimes.stream()
                    .filter(s -> s.getRoom().getRoomId().equals(roomId))
                    .toList();
        }
        
        // Filter by date range if specified
        if (startDate != null && endDate != null) {
            // Đảm bảo startDate >= now (chỉ lấy suất chiếu trong tương lai)
            final LocalDateTime filterStartDate = startDate.isBefore(nowVietnam) ? nowVietnam : startDate;
            final LocalDateTime filterEndDate = endDate;
            showtimes = showtimes.stream()
                    .filter(s -> s.getStartTime().isAfter(filterStartDate) && s.getStartTime().isBefore(filterEndDate))
                    .toList();
        } else {
            // Nếu không có date range, chỉ lấy showtimes trong tương lai
            final LocalDateTime filterNow = nowVietnam;
            showtimes = showtimes.stream()
                    .filter(s -> s.getStartTime().isAfter(filterNow))
                    .toList();
        }
        
        List<ShowtimeResponse> responses = showtimeMapper.toDTOList(showtimes);
        return ResponseEntity.ok(new ApiResponse("Tìm kiếm suất chiếu thành công", responses));
    }
    
    public ResponseEntity<ApiResponse> getAllRooms() {
        List<Room> rooms = roomRepository.findAll();
        List<RoomResponse> responses = roomMapper.toDTOList(rooms);
        return ResponseEntity.ok(new ApiResponse("Lấy danh sách phòng thành công", responses));
    }
    
    public ResponseEntity<ApiResponse> getSeatTypes() {
        List<SeatType> seatTypes = seatTypeRepository.findAll();
        List<SeatTypeResponse> responses = seatTypeMapper.toDTOList(seatTypes);
        return ResponseEntity.ok(new ApiResponse("Lấy danh sách loại ghế thành công", responses));
    }

    public ResponseEntity<ApiResponse> getAllRoom(){
        List<Room> rooms = roomRepository.findAll();
        return ResponseEntity.ok(new ApiResponse("Lấy danh sách các phòng thành công", rooms));
    }
}
