package com.finalproject.cinema.service;

import com.finalproject.cinema.dto.request.MovieRequest;
import com.finalproject.cinema.dto.request.ShowtimeRequest;
import com.finalproject.cinema.dto.response.ApiResponse;
import com.finalproject.cinema.dto.response.MovieResponse;
import com.finalproject.cinema.dto.response.ShowtimeResponse;
import com.finalproject.cinema.dto.response.RevenueOverviewResponse;
import com.finalproject.cinema.dto.response.RevenueChartDataResponse;
import com.finalproject.cinema.dto.response.TopMovieRevenueResponse;
import com.finalproject.cinema.dto.response.CinemaRevenueResponse;
import com.finalproject.cinema.entity.*;
import com.finalproject.cinema.mapper.SeatMapper;
import com.finalproject.cinema.mapper.ShowtimeMapper;
import com.finalproject.cinema.repository.*;
import com.finalproject.cinema.mapper.MovieMapper;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.time.ZonedDateTime;
import java.util.*;
import java.util.stream.Collectors;
import org.apache.poi.ss.usermodel.*;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import java.io.ByteArrayOutputStream;
import java.io.IOException;

@Service
public class AdminService {
    
    @Autowired
    private UserRepository userRepository;
    
    @Autowired
    private MovieRepository movieRepository;
    
    @Autowired
    private BookingRepository bookingRepository;
    
    @Autowired
    private BookingItemRepository bookingItemRepository;
    
    @Autowired
    private ShowtimeRepository showtimeRepository;
    
    @Autowired
    private RoomRepository roomRepository;
    
    @Autowired
    private TypeRepository typeRepository;
    
    @Autowired
    private MovieTypeRepository movieTypeRepository;
    
    @Autowired
    private MovieMapper movieMapper;

    @Autowired
    private  SeatRepository seatRepository;

    @Autowired
    private  ShowtimeSeatRepository showtimeSeatRepository;


    @Autowired
    private ShowtimeMapper showtimeMapper;
    
    @Autowired
    private SystemConfigRepository systemConfigRepository;

    
    // ========== SYSTEM CONFIG ==========
    
    private static final String DEFAULT_SHOWTIME_PRICE_KEY = "DEFAULT_SHOWTIME_PRICE";
    private static final BigDecimal DEFAULT_SHOWTIME_PRICE_FALLBACK = new BigDecimal("50000");
    
    private BigDecimal getDefaultShowtimePriceValue() {
        return systemConfigRepository.findByConfigKey(DEFAULT_SHOWTIME_PRICE_KEY)
                .map(config -> {
                    try {
                        return new BigDecimal(config.getConfigValue());
                    } catch (NumberFormatException e) {
                        return DEFAULT_SHOWTIME_PRICE_FALLBACK;
                    }
                })
                .orElse(DEFAULT_SHOWTIME_PRICE_FALLBACK);
    }
    
    public ResponseEntity<ApiResponse> getDefaultShowtimePrice() {
        BigDecimal price = getDefaultShowtimePriceValue();
        Map<String, Object> response = new HashMap<>();
        response.put("defaultPrice", price);
        return ResponseEntity.ok(new ApiResponse("Lấy giá mặc định thành công", response));
    }
    
    @Transactional
    public ResponseEntity<ApiResponse> updateDefaultShowtimePrice(BigDecimal newPrice) {
        if (newPrice == null || newPrice.compareTo(BigDecimal.ZERO) <= 0) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(new ApiResponse("Giá mặc định phải lớn hơn 0", null));
        }
        
        SystemConfig config = systemConfigRepository.findByConfigKey(DEFAULT_SHOWTIME_PRICE_KEY)
                .orElse(new SystemConfig());
        
        config.setConfigKey(DEFAULT_SHOWTIME_PRICE_KEY);
        config.setConfigValue(newPrice.setScale(0, java.math.RoundingMode.HALF_UP).toString());
        config.setDescription("Giá mặc định khi tạo suất chiếu (VND)");
        
        SystemConfig saved = systemConfigRepository.save(config);
        
        Map<String, Object> response = new HashMap<>();
        response.put("defaultPrice", new BigDecimal(saved.getConfigValue()));
        return ResponseEntity.ok(new ApiResponse("Cập nhật giá mặc định thành công", response));
    }
    
    // ========== DASHBOARD STATISTICS ==========
    
    public ResponseEntity<ApiResponse> getDashboardStats() {
        Map<String, Object> stats = new HashMap<>();
        
        // Tổng số user
        long totalUsers = userRepository.count();
        stats.put("totalUsers", totalUsers);
        
        // Tổng số phim
        long totalMovies = movieRepository.count();
        stats.put("totalMovies", totalMovies);
        
        // Tổng số booking
        long totalBookings = bookingRepository.count();
        stats.put("totalBookings", totalBookings);
        
        // Doanh thu hôm nay
        LocalDate today = LocalDate.now();
        LocalDateTime startOfDay = today.atStartOfDay();
        LocalDateTime endOfDay = today.plusDays(1).atStartOfDay();
        
        List<Booking> todayBookings = bookingRepository.findByCreatedAtBetweenAndStatus(
            startOfDay, endOfDay, Booking.BookingStatus.CONFIRMED);
        BigDecimal todayRevenue = todayBookings.stream()
            .map(Booking::getTotalAmount)
            .reduce(BigDecimal.ZERO, BigDecimal::add);
        stats.put("todayRevenue", todayRevenue);
        
        // Doanh thu tháng này
        LocalDate firstDayOfMonth = today.withDayOfMonth(1);
        LocalDateTime startOfMonth = firstDayOfMonth.atStartOfDay();
        
        List<Booking> monthBookings = bookingRepository.findByCreatedAtBetweenAndStatus(
            startOfMonth, endOfDay, Booking.BookingStatus.CONFIRMED);
        BigDecimal monthRevenue = monthBookings.stream()
            .map(Booking::getTotalAmount)
            .reduce(BigDecimal.ZERO, BigDecimal::add);
        stats.put("monthRevenue", monthRevenue);
        
        // Số booking hôm nay
        stats.put("todayBookings", todayBookings.size());
        
        // Phim đang chiếu
        long nowShowingMovies = movieRepository.countByStatus(Movie.MovieStatus.NOW_SHOWING);
        stats.put("nowShowingMovies", nowShowingMovies);
        
        return ResponseEntity.ok(new ApiResponse("Lấy thống kê thành công", stats));
    }

    // ====== Stats helpers ======
    public ResponseEntity<ApiResponse> getStatsOverview() {
        ZoneId vn = ZoneId.of("Asia/Ho_Chi_Minh");
        LocalDate today = LocalDate.now(vn);

        LocalDateTime startToday = today.atStartOfDay();
        LocalDateTime endToday = today.plusDays(1).atStartOfDay();

        LocalDateTime startYesterday = today.minusDays(1).atStartOfDay();
        LocalDateTime endYesterday = startToday;

        LocalDateTime start7 = today.minusDays(6).atStartOfDay(); // include today → 7 days
        LocalDateTime end7 = endToday;

        LocalDateTime start30 = today.minusDays(29).atStartOfDay();
        LocalDateTime end30 = endToday;

        var status = Booking.BookingStatus.CONFIRMED;

        java.math.BigDecimal revToday = bookingRepository.sumRevenueByStatusAndDateRange(status, startToday, endToday);
        java.math.BigDecimal revYesterday = bookingRepository.sumRevenueByStatusAndDateRange(status, startYesterday, endYesterday);
        java.math.BigDecimal rev7 = bookingRepository.sumRevenueByStatusAndDateRange(status, start7, end7);
        java.math.BigDecimal rev30 = bookingRepository.sumRevenueByStatusAndDateRange(status, start30, end30);

        long ticketsToday = bookingRepository.countTicketsByStatusAndDateRange(status, startToday, endToday);
        long ticketsYesterday = bookingRepository.countTicketsByStatusAndDateRange(status, startYesterday, endYesterday);
        long tickets7 = bookingRepository.countTicketsByStatusAndDateRange(status, start7, end7);
        long tickets30 = bookingRepository.countTicketsByStatusAndDateRange(status, start30, end30);

        com.finalproject.cinema.dto.response.AdminStatsResponse resp = new com.finalproject.cinema.dto.response.AdminStatsResponse(
                ticketsToday, ticketsYesterday, tickets7, tickets30,
                revToday, revYesterday, rev7, rev30
        );
        return ResponseEntity.ok(new ApiResponse("Thống kê tổng quan", resp));
    }

    public ResponseEntity<ApiResponse> getMovieStats(Long movieId) {
        long tickets = bookingItemRepository.countByMovieAndStatus(movieId, Booking.BookingStatus.CONFIRMED);
        java.math.BigDecimal revenue = bookingItemRepository.sumRevenueByMovieAndStatus(movieId, Booking.BookingStatus.CONFIRMED);
        com.finalproject.cinema.dto.response.MovieStatsResponse resp = new com.finalproject.cinema.dto.response.MovieStatsResponse(movieId, tickets, revenue);
        return ResponseEntity.ok(new ApiResponse("Thống kê phim", resp));
    }
    
    // ========== USER MANAGEMENT ==========
    
    public ResponseEntity<ApiResponse> getAllUsers() {
        List<User> users = userRepository.findAll();
        return ResponseEntity.ok(new ApiResponse("Lấy danh sách  thành công", users));
    }
    
    public ResponseEntity<ApiResponse> getUserById(Long userId) {
        return userRepository.findById(userId)
                .map(u -> ResponseEntity.ok(new ApiResponse("Lấy người dùng thành công", u)))
                .orElse(ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(new ApiResponse("Không tìm thấy người dùng", null)));
    }
    
    public ResponseEntity<ApiResponse> updateUserStatus(Long userId, User.UserStatus status) {
        Optional<User> opt = userRepository.findById(userId);
        if (!opt.isPresent()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(new ApiResponse("Không tìm thấy người dùng", null));
        }
        User user = opt.get();
        user.setStatus(status);
        User saved = userRepository.save(user);
        return ResponseEntity.ok(new ApiResponse("Cập nhật trạng thái người dùng thành công", saved));
    }
    
    public ResponseEntity<ApiResponse> deleteUser(Long userId) {
        if (!userRepository.existsById(userId)) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(new ApiResponse("Không tìm thấy người dùng", null));
        }
        userRepository.deleteById(userId);
        return ResponseEntity.ok(new ApiResponse("Xóa người dùng thành công", null));
    }

    // ========== MOVIE MANAGEMENT ==========
    
    public ResponseEntity<ApiResponse> getAllMovies() {
        List<Movie> movies = movieRepository.findAll();
        
        // Map từng phim sang MovieResponse với thông tin types
        List<MovieResponse> movieResponses = movies.stream()
                .map(movie -> {
                    // Lấy danh sách types cho phim này
                    List<MovieType> movieTypes = movieTypeRepository.findByMovieMovieId(movie.getMovieId());
                    List<String> typeNames = movieTypes.stream()
                            .map(mt -> mt.getType().getName())
                            .collect(Collectors.toList());
                    List<Long> typeIds = movieTypes.stream()
                            .map(mt -> mt.getType().getTypeId())
                            .collect(Collectors.toList());
                    
                    // Sử dụng mapper để tạo response với types và typeIds
                    return movieMapper.toDTOWithTypesAndIds(movie, typeNames, typeIds);
                })
                .collect(Collectors.toList());
        
        return ResponseEntity.ok(new ApiResponse("Lấy danh sách phim thành công", movieResponses));
    }
    
    public ResponseEntity<ApiResponse> getMovieById(Long movieId) {
        return movieRepository.findById(movieId)
                .map(movie -> {
                    // Lấy danh sách types cho phim này
                    List<MovieType> movieTypes = movieTypeRepository.findByMovieMovieId(movie.getMovieId());
                    List<String> typeNames = movieTypes.stream()
                            .map(mt -> mt.getType().getName())
                            .collect(Collectors.toList());
                    List<Long> typeIds = movieTypes.stream()
                            .map(mt -> mt.getType().getTypeId())
                            .collect(Collectors.toList());
                    
                    // Sử dụng mapper để tạo response với types và typeIds
                    MovieResponse movieResponse = movieMapper.toDTOWithTypesAndIds(movie, typeNames, typeIds);
                    return ResponseEntity.ok(new ApiResponse("Lấy phim thành công", movieResponse));
                })
                .orElse(ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(new ApiResponse("Không tìm thấy phim", null)));
    }
    
    public ResponseEntity<ApiResponse> createMovie(MovieRequest movieRequest) {
        // Sử dụng mapper để convert từ MovieRequest sang Movie entity
        Movie movie = movieMapper.toEntity(movieRequest);
        
        // Lưu phim trước
        Movie savedMovie = movieRepository.save(movie);
        
        // Xử lý các thể loại nếu có
        if (movieRequest.getTypeIds() != null && !movieRequest.getTypeIds().isEmpty()) {
            for (Long typeId : movieRequest.getTypeIds()) {
                Optional<Type> typeOpt = typeRepository.findById(typeId);
                if (typeOpt.isPresent()) {
                    Type type = typeOpt.get();
                    MovieType movieType = new MovieType();
                    movieType.setMovie(savedMovie);
                    movieType.setType(type);
                    movieTypeRepository.save(movieType);
                }
            }
        }
        
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(new ApiResponse("Tạo phim thành công", savedMovie));
    }
    @Transactional
    public ResponseEntity<ApiResponse> updateMovie(Long id, MovieRequest request) {
        // 1) Tìm movie, nếu không có thì báo lỗi
        Movie movie = movieRepository.findById(id).get();

        // 2) Cập nhật entity hiện có
        movieMapper.updateEntityFromDTO(movie, request);

        // 3) Xóa tất cả MovieType cũ liên quan đến movie này
        movieTypeRepository.deleteByMovieMovieId(movie.getMovieId());

        // 4) Nếu không có typeIds → trả về ngay
        if (request.getTypeIds() == null || request.getTypeIds().isEmpty()) {
            Movie saved = movieRepository.save(movie);
            return ResponseEntity.ok(new ApiResponse("Cập nhật phim thành công", saved));
        }

        // 5) Tạo MovieType mới với types được chọn lại
        List<MovieType> links = request.getTypeIds().stream().map(typeId -> {
            MovieType mt = new MovieType();
            mt.setMovie(movie);
            // Sử dụng getReferenceById thay vì findAllById
            mt.setType(typeRepository.getReferenceById(typeId));
            return mt;
        }).toList();

        movieTypeRepository.saveAll(links);

        Movie saved = movieRepository.save(movie);
        return ResponseEntity.ok(new ApiResponse("Cập nhật phim thành công", saved));
    }

    
    public ResponseEntity<ApiResponse> deleteMovie(Long movieId) {
        if (!movieRepository.existsById(movieId)) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(new ApiResponse("Không tìm thấy phim", null));
        }
        movieRepository.deleteById(movieId);
        return ResponseEntity.ok(new ApiResponse("Xóa phim thành công", null));
    }
    
    public ResponseEntity<ApiResponse> getMoviesByStatus(Movie.MovieStatus status) {
        List<Movie> movies = movieRepository.findByStatus(status);
        
        // Map từng phim sang MovieResponse với thông tin types
        List<MovieResponse> movieResponses = movies.stream()
                .map(movie -> {
                    // Lấy danh sách types cho phim này
                    List<MovieType> movieTypes = movieTypeRepository.findByMovieMovieId(movie.getMovieId());
                    List<String> typeNames = movieTypes.stream()
                            .map(mt -> mt.getType().getName())
                            .collect(Collectors.toList());
                    List<Long> typeIds = movieTypes.stream()
                            .map(mt -> mt.getType().getTypeId())
                            .collect(Collectors.toList());
                    
                    // Sử dụng mapper để tạo response với types và typeIds
                    return movieMapper.toDTOWithTypesAndIds(movie, typeNames, typeIds);
                })
                .collect(Collectors.toList());
        
        return ResponseEntity.ok(new ApiResponse("Lấy danh sách phim theo trạng thái thành công", movieResponses));
    }

    public ResponseEntity<ApiResponse> getTypes() {
        List<Type> types = typeRepository.findAll();
        return ResponseEntity.ok(new ApiResponse("Lấy danh sách thể loại phim thành công", types));
    }

    @Transactional
    public ResponseEntity<ApiResponse> getMoviesByName(String name) {
        // 1) Validate
        if (name == null || name.isBlank()) {
            return ResponseEntity.badRequest()
                    .body(new ApiResponse("Tên phim không được trống", null));
        }
        String keyword = name.trim();

        // 2) Tìm danh sách phim theo tên (contains, ignore-case)
        List<Movie> movies = movieRepository.searchMovies(keyword);

        if (movies.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(new ApiResponse("Không tìm thấy phim: " + name, List.of()));
        }

        // 3) Lấy toàn bộ movieId để truy vấn types một lần (tránh N+1)
        List<Long> movieIds = movies.stream()
                .map(Movie::getMovieId)
                .filter(Objects::nonNull)
                .toList();

        // 4) Truy vấn tất cả MovieType theo danh sách movieIds
        List<MovieType> allMovieTypes = movieTypeRepository.findByMovieMovieIdIn(movieIds);

        // 5) Gom MovieType theo movieId để tra nhanh
        Map<Long, List<MovieType>> typesByMovieId = allMovieTypes.stream()
                .filter(mt -> mt.getMovie() != null && mt.getMovie().getMovieId() != null)
                .collect(Collectors.groupingBy(mt -> mt.getMovie().getMovieId()));

        // 6) Map sang DTO cho từng phim
        List<MovieResponse> responses = movies.stream().map(m -> {
            List<MovieType> mts = typesByMovieId.getOrDefault(m.getMovieId(), List.of());

            List<String> typeNames = mts.stream()
                    .map(MovieType::getType)         // entity Type
                    .filter(Objects::nonNull)
                    .map(Type::getName)
                    .filter(Objects::nonNull)
                    .map(String::trim)
                    .filter(s -> !s.isEmpty())
                    .distinct()
                    .toList();

            List<Long> typeIds = mts.stream()
                    .map(MovieType::getType)
                    .filter(Objects::nonNull)
                    .map(Type::getTypeId)
                    .filter(Objects::nonNull)
                    .distinct()
                    .toList();

            return movieMapper.toDTOWithTypesAndIds(m, typeNames, typeIds);
        }).toList();

        // 7) Trả về
        return ResponseEntity.ok(new ApiResponse("Lấy phim thành công", responses));
    }

    
    // ========== BOOKING MANAGEMENT ==========
    
    public ResponseEntity<ApiResponse> getAllBookings(int page, int size) {
        Pageable pageable = PageRequest.of(page, size);
        Page<Booking> pageResult = bookingRepository.findAll(pageable);
        return ResponseEntity.ok(new ApiResponse("Lấy danh sách booking thành công", pageResult));
    }
    
    public ResponseEntity<ApiResponse> getBookingById(Long bookingId) {
        return bookingRepository.findById(bookingId)
                .map(b -> ResponseEntity.ok(new ApiResponse("Lấy booking thành công", b)))
                .orElse(ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(new ApiResponse("Không tìm thấy booking", null)));
    }
    
    public ResponseEntity<ApiResponse> updateBookingStatus(Long bookingId, Booking.BookingStatus status) {
        Optional<Booking> opt = bookingRepository.findById(bookingId);
        if (!opt.isPresent()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(new ApiResponse("Không tìm thấy booking", null));
        }
        Booking booking = opt.get();
        booking.setStatus(status);
        Booking saved = bookingRepository.save(booking);
        return ResponseEntity.ok(new ApiResponse("Cập nhật trạng thái booking thành công", saved));
    }
    
    public ResponseEntity<ApiResponse> getBookingsByStatus(Booking.BookingStatus status) {
        List<Booking> bookings = bookingRepository.findByStatus(status);
        return ResponseEntity.ok(new ApiResponse("Lấy danh sách booking theo trạng thái thành công", bookings));
    }
    
    public ResponseEntity<ApiResponse> getBookingsByDateRange(LocalDateTime startDate, LocalDateTime endDate) {
        List<Booking> bookings = bookingRepository.findByCreatedAtBetween(startDate, endDate);
        return ResponseEntity.ok(new ApiResponse("Lấy danh sách booking theo khoảng thời gian thành công", bookings));
    }
    
    // ========== SHOWTIME MANAGEMENT ==========
    
    @Transactional(readOnly = true)
    public ResponseEntity<ApiResponse> getAllShowtimes(int page, int size) {
        // Fetch all with JOIN FETCH to avoid Hibernate proxy issues
        List<Showtime> allShowtimes = showtimeRepository.findAllWithRelations();
        
        // Apply pagination manually
        int start = page * size;
        int end = Math.min(start + size, allShowtimes.size());
        List<Showtime> paginatedShowtimes = start < allShowtimes.size() 
            ? allShowtimes.subList(start, end) 
            : new ArrayList<>();
        
        // Convert to DTO to avoid Hibernate proxy serialization issues
        List<ShowtimeResponse> showtimeResponses = paginatedShowtimes.stream()
                .map(showtimeMapper::toDTO)
                .collect(Collectors.toList());
        
        // Create a simple response map instead of Page object
        Map<String, Object> response = new HashMap<>();
        response.put("content", showtimeResponses);
        response.put("totalElements", allShowtimes.size());
        response.put("totalPages", (int) Math.ceil((double) allShowtimes.size() / size));
        response.put("size", size);
        response.put("number", page);
        
        return ResponseEntity.ok(new ApiResponse("Lấy danh sách suất chiếu thành công", response));
    }
    
    public ResponseEntity<ApiResponse> getShowtimeById(Long showtimeId) {
        return showtimeRepository.findById(showtimeId)
                .map(s -> ResponseEntity.ok(new ApiResponse("Lấy suất chiếu thành công", s)))
                .orElse(ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(new ApiResponse("Không tìm thấy suất chiếu", null)));
    }

    @Transactional
    public ResponseEntity<ApiResponse> addShowtime(ShowtimeRequest request){
        // 1) Validate required fields
        if (request.getMovieId() == null || request.getRoomId() == null ||
                request.getStartTime() == null) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(new ApiResponse("Thiếu dữ liệu bắt buộc (movieId, roomId, startTime)", null));
        }

        // Debug logging for timezone issues
        System.out.println("=== SHOWTIME DEBUG ===");
        System.out.println("Received startTime: " + request.getStartTime());
        System.out.println("Current time (Vietnam): " + ZonedDateTime.now(ZoneId.of("Asia/Ho_Chi_Minh")));
        System.out.println("Current time (UTC): " + ZonedDateTime.now(ZoneId.of("UTC")));
        System.out.println("====================");

        // 2) Check if movie exists
        Optional<Movie> movieOpt = movieRepository.findById(request.getMovieId());
        if (!movieOpt.isPresent()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(new ApiResponse("Không tìm thấy phim", null));
        }

        // 3) Check if room exists
        Optional<Room> roomOpt = roomRepository.findById(request.getRoomId());
        if (!roomOpt.isPresent()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(new ApiResponse("Không tìm thấy phòng", null));
        }

        Movie movie = movieOpt.get();
        Room room = roomOpt.get();
        
        // Default base price if not provided - get from system config
        BigDecimal defaultBasePrice = request.getBasePrice() != null ? request.getBasePrice() : getDefaultShowtimePriceValue();

        // 4) Parse startTime from request and ensure it's treated as Vietnam timezone
        // Request có thể gửi với timezone (+07:00) hoặc không có timezone
        // Cần đảm bảo parse đúng timezone VN để lưu DB đúng
        ZoneId vietnamZone = ZoneId.of("Asia/Ho_Chi_Minh");
        LocalDateTime startTime = request.getStartTime();
        
        // Nếu request.getStartTime() đã là LocalDateTime (được Jackson parse),
        // thì nó đã được treat như VN timezone (theo config spring.jackson.time-zone)
        // Nhưng để chắc chắn, convert lại từ VN timezone
        // Nếu startTime null, không thể parse
        if (startTime == null) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(new ApiResponse("Thời gian bắt đầu không được để trống", null));
        }
        
        // Treat startTime như VN timezone (đảm bảo giá trị đúng)
        // LocalDateTime từ request đã được Jackson parse theo VN timezone
        // Nên không cần convert, chỉ cần đảm bảo so sánh với VN time hiện tại
        
        // 5) Calculate end time if not provided
        LocalDateTime endTime = request.getEndTime();
        if (endTime == null) {
            if (movie.getDurationMin() == null) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                        .body(new ApiResponse("Phim chưa có thời lượng để suy ra endTime", null));
            }
            endTime = startTime.plusMinutes(movie.getDurationMin());
        }

        // 6) Validate time logic: endTime after startTime
        if (!endTime.isAfter(startTime)) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(new ApiResponse("endTime phải sau startTime", null));
        }

        // 7) startTime must be strictly in the future (now)
        // Sử dụng timezone Việt Nam để so sánh chính xác
        ZonedDateTime nowVietnam = ZonedDateTime.now(vietnamZone);
        ZonedDateTime startTimeVietnam = startTime.atZone(vietnamZone);
        
        if (!startTimeVietnam.isAfter(nowVietnam)) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(new ApiResponse("Thời gian bắt đầu phải lớn hơn thời điểm hiện tại", null));
        }

        // 8) Check for overlapping showtimes in the same room
        boolean overlap = showtimeRepository.existsOverlappingShowtime(room.getRoomId(), startTime, endTime);
        if (overlap) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(new ApiResponse("Suất chiếu trùng thời gian trong cùng phòng", null));
        }

        // 8) Create showtime
        Showtime showtime = new Showtime();
        showtime.setMovie(movie);
        showtime.setRoom(room);
        showtime.setStartTime(startTime);
        showtime.setEndTime(endTime);
        showtime.setBasePrice(defaultBasePrice);

        Showtime savedShowtime = showtimeRepository.save(showtime);

        // 9) Get all seats in the room
        List<Seat> seats = seatRepository.findByRoomRoomId(room.getRoomId());

        // 10) Create showtime seats for all seats in the room
        List<ShowtimeSeat> showtimeSeats = new ArrayList<>();
        for (Seat seat : seats) {
            ShowtimeSeat showtimeSeat = new ShowtimeSeat();
            showtimeSeat.setShowtime(savedShowtime);
            showtimeSeat.setSeat(seat);
            showtimeSeat.setStatus(ShowtimeSeat.SeatStatus.AVAILABLE);

            // Calculate price based on seat type and base price
            // Giá = basePrice * priceModifier (hệ số nhân)
            BigDecimal priceModifier = seat.getSeatType() != null && seat.getSeatType().getPriceModifier() != null
                    ? seat.getSeatType().getPriceModifier()
                    : BigDecimal.ONE;
            BigDecimal seatPrice = defaultBasePrice
                    .multiply(priceModifier)
                    .setScale(0, java.math.RoundingMode.HALF_UP);
            showtimeSeat.setPrice(seatPrice);

            showtimeSeats.add(showtimeSeat);
        }

        // 11) Save all showtime seats
        showtimeSeatRepository.saveAll(showtimeSeats);

        // 12) Convert to response
        ShowtimeResponse response = showtimeMapper.toDTO(savedShowtime);

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(new ApiResponse("Tạo suất chiếu thành công", response));
    }

    @Transactional
    public ResponseEntity<ApiResponse> updateShowtimePrice(Long showtimeId, BigDecimal newBasePrice) {
        if (newBasePrice == null || newBasePrice.compareTo(BigDecimal.ZERO) <= 0) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(new ApiResponse("Giá cơ bản phải lớn hơn 0", null));
        }
        Optional<Showtime> opt = showtimeRepository.findById(showtimeId);
        if (!opt.isPresent()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(new ApiResponse("Không tìm thấy suất chiếu", null));
        }
        Showtime showtime = opt.get();
        showtime.setBasePrice(newBasePrice.setScale(0, java.math.RoundingMode.HALF_UP));
        Showtime saved = showtimeRepository.save(showtime);

        // Update all showtime seat prices accordingly
        List<ShowtimeSeat> sts = showtimeSeatRepository.findByShowtimeShowtimeId(showtimeId);
        for (ShowtimeSeat st : sts) {
            BigDecimal priceModifier = st.getSeat().getSeatType() != null && st.getSeat().getSeatType().getPriceModifier() != null
                    ? st.getSeat().getSeatType().getPriceModifier()
                    : BigDecimal.ONE;
            BigDecimal seatPrice = newBasePrice.multiply(priceModifier).setScale(0, java.math.RoundingMode.HALF_UP);
            st.setPrice(seatPrice);
        }
        showtimeSeatRepository.saveAll(sts);

        // Convert to DTO to avoid Hibernate proxy issues
        ShowtimeResponse response = showtimeMapper.toDTO(saved);
        return ResponseEntity.ok(new ApiResponse("Cập nhật giá cơ bản thành công", response));
    }


    @Transactional
    public ResponseEntity<ApiResponse> updateShowtime(Long showtimeId, ShowtimeRequest request) {
        if (!showtimeRepository.existsById(showtimeId)) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(new ApiResponse("Không tìm thấy suất chiếu để cập nhật", null));
        }
        
        // Get existing showtime to preserve relationships
        Optional<Showtime> existingOpt = showtimeRepository.findById(showtimeId);
        if (!existingOpt.isPresent()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(new ApiResponse("Không tìm thấy suất chiếu để cập nhật", null));
        }
        
        Showtime existing = existingOpt.get();
        
        // Update start time if provided
        if (request.getStartTime() != null) {
            // Validate start time is in the future
            ZoneId vietnamZone = ZoneId.of("Asia/Ho_Chi_Minh");
            ZonedDateTime nowVietnam = ZonedDateTime.now(vietnamZone);
            ZonedDateTime startTimeVietnam = request.getStartTime().atZone(vietnamZone);
            
            if (!startTimeVietnam.isAfter(nowVietnam)) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                        .body(new ApiResponse("Thời gian bắt đầu phải lớn hơn thời điểm hiện tại", null));
            }
            
            existing.setStartTime(request.getStartTime());
            
            // Recalculate end time if movie has duration
            if (existing.getMovie() != null && existing.getMovie().getDurationMin() != null) {
                LocalDateTime newEndTime = request.getStartTime().plusMinutes(existing.getMovie().getDurationMin());
                existing.setEndTime(newEndTime);
            } else if (request.getEndTime() != null) {
                existing.setEndTime(request.getEndTime());
            }
        }
        
        // Update base price if provided
        if (request.getBasePrice() != null) {
            existing.setBasePrice(request.getBasePrice().setScale(0, java.math.RoundingMode.HALF_UP));
            
            // Update all showtime seat prices accordingly
            List<ShowtimeSeat> sts = showtimeSeatRepository.findByShowtimeShowtimeId(showtimeId);
            for (ShowtimeSeat st : sts) {
                BigDecimal priceModifier = st.getSeat().getSeatType() != null && st.getSeat().getSeatType().getPriceModifier() != null
                        ? st.getSeat().getSeatType().getPriceModifier()
                        : BigDecimal.ONE;
                BigDecimal seatPrice = request.getBasePrice().multiply(priceModifier).setScale(0, java.math.RoundingMode.HALF_UP);
                st.setPrice(seatPrice);
            }
            showtimeSeatRepository.saveAll(sts);
        }
        
        Showtime saved = showtimeRepository.save(existing);
        
        // Convert to DTO to avoid Hibernate proxy issues
        ShowtimeResponse response = showtimeMapper.toDTO(saved);
        return ResponseEntity.ok(new ApiResponse("Cập nhật suất chiếu thành công", response));
    }
    
    public ResponseEntity<ApiResponse> deleteShowtime(Long showtimeId) {
        if (!showtimeRepository.existsById(showtimeId)) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(new ApiResponse("Không tìm thấy suất chiếu", null));
        }
        showtimeRepository.deleteById(showtimeId);
        return ResponseEntity.ok(new ApiResponse("Xóa suất chiếu thành công", null));
    }
    
    public ResponseEntity<ApiResponse> getShowtimesByMovie(Long movieId) {
        // Filter chỉ lấy showtimes trong tương lai (sử dụng timezone Việt Nam)
        // DB lưu datetime theo Vietnam timezone (sau khi đổi serverTimezone)
        ZoneId vietnamZone = ZoneId.of("Asia/Ho_Chi_Minh");
        LocalDateTime nowVietnam = ZonedDateTime.now(vietnamZone).toLocalDateTime();
        
        // Sử dụng repository method để filter ở DB level (hiệu quả hơn)
        // Chỉ lấy showtimes có startTime > now (Vietnam time)
        List<Showtime> showtimes = showtimeRepository.findByMovieMovieIdAndStartTimeAfter(movieId, nowVietnam);
        
        return ResponseEntity.ok(new ApiResponse("Lấy danh sách suất chiếu theo phim thành công", showtimes));
    }
    
    public ResponseEntity<ApiResponse> getShowtimesByRoom(Long roomId) {
        // Filter chỉ lấy showtimes trong tương lai (sử dụng timezone Việt Nam)
        // DB lưu datetime theo Vietnam timezone (sau khi đổi serverTimezone)
        ZoneId vietnamZone = ZoneId.of("Asia/Ho_Chi_Minh");
        LocalDateTime nowVietnam = ZonedDateTime.now(vietnamZone).toLocalDateTime();
        
        // Sử dụng repository method để filter ở DB level (hiệu quả hơn)
        // Chỉ lấy showtimes có startTime > now (Vietnam time)
        List<Showtime> showtimes = showtimeRepository.findByRoomRoomIdAndStartTimeAfter(roomId, nowVietnam);
        
        return ResponseEntity.ok(new ApiResponse("Lấy danh sách suất chiếu theo phòng thành công", showtimes));
    }
    
    // ========== ROOM MANAGEMENT ==========
    
    public ResponseEntity<ApiResponse> getAllRooms() {
        List<Room> rooms = roomRepository.findAll();
        return ResponseEntity.ok(new ApiResponse("Lấy danh sách phòng thành công", rooms));
    }
    
    public ResponseEntity<ApiResponse> getRoomById(Long roomId) {
        return roomRepository.findById(roomId)
                .map(r -> ResponseEntity.ok(new ApiResponse("Lấy phòng thành công", r)))
                .orElse(ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(new ApiResponse("Không tìm thấy phòng", null)));
    }
    
    public ResponseEntity<ApiResponse> createRoom(Room room) {
        Room saved = roomRepository.save(room);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(new ApiResponse("Tạo phòng thành công", saved));
    }
    
    public ResponseEntity<ApiResponse> updateRoom(Room room) {
        if (room.getRoomId() == null || !roomRepository.existsById(room.getRoomId())) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(new ApiResponse("Không tìm thấy phòng để cập nhật", null));
        }
        Room saved = roomRepository.save(room);
        return ResponseEntity.ok(new ApiResponse("Cập nhật phòng thành công", saved));
    }
    
    public ResponseEntity<ApiResponse> deleteRoom(Long roomId) {
        if (!roomRepository.existsById(roomId)) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(new ApiResponse("Không tìm thấy phòng", null));
        }
        roomRepository.deleteById(roomId);
        return ResponseEntity.ok(new ApiResponse("Xóa phòng thành công", null));
    }
    
    // ========== TYPE MANAGEMENT ==========
    
    public ResponseEntity<ApiResponse> getAllTypes() {
        List<Type> types = typeRepository.findAll();
        return ResponseEntity.ok(new ApiResponse("Lấy danh sách thể loại thành công", types));
    }
    
    public ResponseEntity<ApiResponse> getTypeById(Long typeId) {
        return typeRepository.findById(typeId)
                .map(t -> ResponseEntity.ok(new ApiResponse("Lấy thể loại thành công", t)))
                .orElse(ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(new ApiResponse("Không tìm thấy thể loại", null)));
    }
    
    public ResponseEntity<ApiResponse> createType(Type type) {
        Type saved = typeRepository.save(type);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(new ApiResponse("Tạo thể loại thành công", saved));
    }
    
    public ResponseEntity<ApiResponse> updateType(Type type) {
        if (type.getTypeId() == null || !typeRepository.existsById(type.getTypeId())) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(new ApiResponse("Không tìm thấy thể loại để cập nhật", null));
        }
        Type saved = typeRepository.save(type);
        return ResponseEntity.ok(new ApiResponse("Cập nhật thể loại thành công", saved));
    }
    
    public ResponseEntity<ApiResponse> deleteType(Long typeId) {
        if (!typeRepository.existsById(typeId)) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(new ApiResponse("Không tìm thấy thể loại", null));
        }
        typeRepository.deleteById(typeId);
        return ResponseEntity.ok(new ApiResponse("Xóa thể loại thành công", null));
    }
    
    // ========== REVENUE MANAGEMENT ==========
    
    @Transactional(readOnly = true)
    public ResponseEntity<ApiResponse> getRevenueOverview(int year) {
        ZoneId vn = ZoneId.of("Asia/Ho_Chi_Minh");
        LocalDate today = LocalDate.now(vn);
        
        // Tính tổng doanh thu và vé của năm
        LocalDateTime startOfYear = LocalDate.of(year, 1, 1).atStartOfDay();
        LocalDateTime endOfYear = LocalDate.of(year + 1, 1, 1).atStartOfDay();
        
        Booking.BookingStatus status = Booking.BookingStatus.CONFIRMED;
        
        BigDecimal totalRevenue = bookingRepository.sumRevenueByStatusAndDateRange(status, startOfYear, endOfYear);
        Long totalTickets = bookingRepository.countTicketsByStatusAndDateRange(status, startOfYear, endOfYear);
        Long totalMovies = bookingRepository.countDistinctMoviesByYear(status, startOfYear, endOfYear);
        
        // Tính tăng trưởng: so sánh với năm trước
        BigDecimal lastYearRevenue = BigDecimal.ZERO;
        if (year > 2000) {
            LocalDateTime startLastYear = LocalDate.of(year - 1, 1, 1).atStartOfDay();
            LocalDateTime endLastYear = LocalDate.of(year, 1, 1).atStartOfDay();
            lastYearRevenue = bookingRepository.sumRevenueByStatusAndDateRange(status, startLastYear, endLastYear);
        }
        
        Double growthRate = 0.0;
        if (lastYearRevenue.compareTo(BigDecimal.ZERO) > 0) {
            growthRate = ((totalRevenue.subtract(lastYearRevenue)).divide(lastYearRevenue, 4, java.math.RoundingMode.HALF_UP))
                    .multiply(new BigDecimal("100")).doubleValue();
        }
        
        RevenueOverviewResponse response = new RevenueOverviewResponse(
            totalRevenue.setScale(0, java.math.RoundingMode.HALF_UP),
            totalTickets,
            totalMovies,
            growthRate
        );
        
        return ResponseEntity.ok(new ApiResponse("Lấy tổng quan doanh thu thành công", response));
    }
    
    @Transactional(readOnly = true)
    public ResponseEntity<ApiResponse> getRevenueChart(String period, int year) {
        Booking.BookingStatus status = Booking.BookingStatus.CONFIRMED;
        List<RevenueChartDataResponse> chartData = new ArrayList<>();
        
        if ("tháng".equals(period)) {
            // Dữ liệu theo tháng
            for (int month = 1; month <= 12; month++) {
                LocalDateTime startOfMonth = LocalDate.of(year, month, 1).atStartOfDay();
                LocalDateTime endOfMonth = startOfMonth.plusMonths(1);
                
                BigDecimal revenue = bookingRepository.sumRevenueByYearAndMonth(status, startOfMonth, endOfMonth);
                Long tickets = bookingRepository.countTicketsByYearAndMonth(status, startOfMonth, endOfMonth);
                Long movies = bookingRepository.countDistinctMoviesByYearAndMonth(status, startOfMonth, endOfMonth);
                
                chartData.add(new RevenueChartDataResponse(
                    "Tháng " + month,
                    revenue.setScale(0, java.math.RoundingMode.HALF_UP),
                    tickets,
                    movies
                ));
            }
        } else {
            // Dữ liệu theo ngày (30 ngày gần nhất)
            ZoneId vn = ZoneId.of("Asia/Ho_Chi_Minh");
            LocalDate today = LocalDate.now(vn);
            
            for (int i = 29; i >= 0; i--) {
                LocalDate date = today.minusDays(i);
                LocalDateTime startOfDay = date.atStartOfDay();
                LocalDateTime endOfDay = date.plusDays(1).atStartOfDay();
                
                BigDecimal revenue = bookingRepository.sumRevenueByDate(status, startOfDay, endOfDay);
                Long tickets = bookingRepository.countTicketsByDate(status, startOfDay, endOfDay);
                
                // Count distinct movies for this date
                long movies = bookingRepository.countDistinctMoviesByYearAndMonth(status, startOfDay, endOfDay);
                
                chartData.add(new RevenueChartDataResponse(
                    date.toString(),
                    revenue.setScale(0, java.math.RoundingMode.HALF_UP),
                    tickets,
                    movies
                ));
            }
        }
        
        return ResponseEntity.ok(new ApiResponse("Lấy dữ liệu biểu đồ thành công", chartData));
    }
    
    @Transactional(readOnly = true)
    public ResponseEntity<ApiResponse> getTopMoviesRevenue(int year, int limit) {
        Booking.BookingStatus status = Booking.BookingStatus.CONFIRMED;
        
        // Tổng doanh thu năm để tính %
        LocalDateTime startOfYear = LocalDate.of(year, 1, 1).atStartOfDay();
        LocalDateTime endOfYear = LocalDate.of(year + 1, 1, 1).atStartOfDay();
        BigDecimal totalRevenue = bookingRepository.sumRevenueByStatusAndDateRange(status, startOfYear, endOfYear);
        
        List<Object[]> results = bookingItemRepository.findTopMoviesByRevenue(status, startOfYear, endOfYear);
        
        List<TopMovieRevenueResponse> topMovies = new ArrayList<>();
        int count = 0;
        for (Object[] row : results) {
            if (count >= limit) break;
            
            Long movieId = ((Number) row[0]).longValue();
            String movieName = (String) row[1];
            BigDecimal revenue = (BigDecimal) row[2];
            Long tickets = ((Number) row[3]).longValue();
            
            Double percentage = 0.0;
            if (totalRevenue.compareTo(BigDecimal.ZERO) > 0) {
                percentage = revenue.divide(totalRevenue, 4, java.math.RoundingMode.HALF_UP)
                        .multiply(new BigDecimal("100")).doubleValue();
            }
            
            topMovies.add(new TopMovieRevenueResponse(
                movieId,
                movieName,
                revenue.setScale(0, java.math.RoundingMode.HALF_UP),
                tickets,
                percentage
            ));
            count++;
        }
        
        return ResponseEntity.ok(new ApiResponse("Lấy top phim doanh thu cao thành công", topMovies));
    }
    
    @Transactional(readOnly = true)
    public ResponseEntity<ApiResponse> getRevenueByRoom(int year) {
        Booking.BookingStatus status = Booking.BookingStatus.CONFIRMED;
        
        // Tổng doanh thu năm để tính %
        LocalDateTime startOfYear = LocalDate.of(year, 1, 1).atStartOfDay();
        LocalDateTime endOfYear = LocalDate.of(year + 1, 1, 1).atStartOfDay();
        BigDecimal totalRevenue = bookingRepository.sumRevenueByStatusAndDateRange(status, startOfYear, endOfYear);
        
        List<Object[]> results = bookingItemRepository.findRevenueByRoom(status, startOfYear, endOfYear);
        
        List<CinemaRevenueResponse> cinemaRevenues = new ArrayList<>();
        for (Object[] row : results) {
            Long roomId = ((Number) row[0]).longValue();
            String roomName = (String) row[1];
            BigDecimal revenue = (BigDecimal) row[2];
            Long tickets = ((Number) row[3]).longValue();
            
            Double percentage = 0.0;
            if (totalRevenue.compareTo(BigDecimal.ZERO) > 0) {
                percentage = revenue.divide(totalRevenue, 4, java.math.RoundingMode.HALF_UP)
                        .multiply(new BigDecimal("100")).doubleValue();
            }
            
            cinemaRevenues.add(new CinemaRevenueResponse(
                roomId,
                roomName,
                revenue.setScale(0, java.math.RoundingMode.HALF_UP),
                tickets,
                percentage
            ));
        }
        
        return ResponseEntity.ok(new ApiResponse("Lấy doanh thu theo rạp thành công", cinemaRevenues));
    }
    
    @Transactional(readOnly = true)
    public ResponseEntity<byte[]> exportRevenueExcel(int year) {
        try {
            Booking.BookingStatus status = Booking.BookingStatus.CONFIRMED;
            LocalDateTime startOfYear = LocalDate.of(year, 1, 1).atStartOfDay();
            LocalDateTime endOfYear = LocalDate.of(year + 1, 1, 1).atStartOfDay();
            
            // Lấy tất cả phim (không giới hạn limit)
            List<Object[]> results = bookingItemRepository.findTopMoviesByRevenue(status, startOfYear, endOfYear);
            
            // Tạo workbook và sheet
            Workbook workbook = new XSSFWorkbook();
            Sheet sheet = workbook.createSheet("Doanh thu phim " + year);
            
            // Tạo style cho header
            CellStyle headerStyle = workbook.createCellStyle();
            Font headerFont = workbook.createFont();
            headerFont.setBold(true);
            headerFont.setFontHeightInPoints((short) 12);
            headerStyle.setFont(headerFont);
            headerStyle.setFillForegroundColor(IndexedColors.LIGHT_BLUE.getIndex());
            headerStyle.setFillPattern(FillPatternType.SOLID_FOREGROUND);
            headerStyle.setBorderBottom(BorderStyle.THIN);
            headerStyle.setBorderTop(BorderStyle.THIN);
            headerStyle.setBorderLeft(BorderStyle.THIN);
            headerStyle.setBorderRight(BorderStyle.THIN);
            headerStyle.setAlignment(HorizontalAlignment.CENTER);
            
            // Tạo style cho cells
            CellStyle cellStyle = workbook.createCellStyle();
            cellStyle.setBorderBottom(BorderStyle.THIN);
            cellStyle.setBorderTop(BorderStyle.THIN);
            cellStyle.setBorderLeft(BorderStyle.THIN);
            cellStyle.setBorderRight(BorderStyle.THIN);
            
            CellStyle numberStyle = workbook.createCellStyle();
            numberStyle.cloneStyleFrom(cellStyle);
            DataFormat format = workbook.createDataFormat();
            numberStyle.setDataFormat(format.getFormat("#,##0"));
            
            CellStyle currencyStyle = workbook.createCellStyle();
            currencyStyle.cloneStyleFrom(cellStyle);
            currencyStyle.setDataFormat(format.getFormat("#,##0"));
            
            // Tạo header row
            Row headerRow = sheet.createRow(0);
            String[] headers = {"Tên phim", "Số vé đã đặt", "Tiền thu được (VND)"};
            for (int i = 0; i < headers.length; i++) {
                Cell cell = headerRow.createCell(i);
                cell.setCellValue(headers[i]);
                cell.setCellStyle(headerStyle);
            }
            
            // Thêm dữ liệu
            int rowNum = 1;
            for (Object[] row : results) {
                Row dataRow = sheet.createRow(rowNum);
                
                // Tên phim
                Cell movieNameCell = dataRow.createCell(0);
                movieNameCell.setCellValue((String) row[1]);
                movieNameCell.setCellStyle(cellStyle);
                
                // Số vé đã đặt
                Cell ticketsCell = dataRow.createCell(1);
                Long tickets = ((Number) row[3]).longValue();
                ticketsCell.setCellValue(tickets.doubleValue());
                ticketsCell.setCellStyle(numberStyle);
                
                // Tiền thu được
                Cell revenueCell = dataRow.createCell(2);
                BigDecimal revenue = (BigDecimal) row[2];
                revenueCell.setCellValue(revenue.doubleValue());
                revenueCell.setCellStyle(currencyStyle);
                
                rowNum++;
            }
            
            // Auto-size columns
            for (int i = 0; i < headers.length; i++) {
                sheet.autoSizeColumn(i);
                // Thêm padding
                sheet.setColumnWidth(i, sheet.getColumnWidth(i) + 2000);
            }
            
            // Ghi workbook vào ByteArrayOutputStream
            ByteArrayOutputStream outputStream = new ByteArrayOutputStream();
            workbook.write(outputStream);
            workbook.close();
            
            byte[] excelBytes = outputStream.toByteArray();
            outputStream.close();
            
            // Tạo response với file Excel
            HttpHeaders responseHeaders = new HttpHeaders();
            responseHeaders.setContentType(MediaType.APPLICATION_OCTET_STREAM);
            responseHeaders.setContentDispositionFormData("attachment", 
                "doanh_thu_phim_" + year + ".xlsx");
            responseHeaders.setContentLength(excelBytes.length);
            
            return ResponseEntity.ok()
                    .headers(responseHeaders)
                    .body(excelBytes);
                    
        } catch (IOException e) {
            e.printStackTrace();
            throw new RuntimeException("Lỗi khi tạo file Excel: " + e.getMessage());
        }
    }
}
