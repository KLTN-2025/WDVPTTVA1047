package com.finalproject.cinema.service;

import com.finalproject.cinema.dto.response.ApiResponse;
import com.finalproject.cinema.dto.response.MovieResponse;
import com.finalproject.cinema.entity.Movie;
import com.finalproject.cinema.entity.MovieType;
import com.finalproject.cinema.mapper.MovieMapper;
import com.finalproject.cinema.repository.MovieRepository;
import com.finalproject.cinema.repository.MovieTypeRepository;
import com.finalproject.cinema.repository.TypeRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;

import java.util.Arrays;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import java.util.stream.Collectors;

@Service
public class HomePageService {
    private final MovieRepository movieRepository;
    private final MovieMapper movieMapper;
    private final MovieTypeRepository movieTypeRepository;
    private final TypeRepository typeRepository;

    @Autowired
    public HomePageService(MovieRepository movieRepository,
                           MovieMapper movieMapper,
                           MovieTypeRepository movieTypeRepository,
                           TypeRepository typeRepository) {
        this.movieRepository = movieRepository;
        this.movieMapper = movieMapper;
        this.movieTypeRepository = movieTypeRepository;
        this.typeRepository = typeRepository;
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

                    // Sử dụng mapper để tạo response với types
                    return movieMapper.toDTOWithTypes(movie, typeNames);
                })
                .collect(Collectors.toList());

        return ResponseEntity.ok(new ApiResponse("Lấy danh sách phim theo trạng thái thành công", movieResponses));
    }
    
    public ResponseEntity<ApiResponse> getNowShowingMovies() {
        return getMoviesByStatus(Movie.MovieStatus.NOW_SHOWING);
    }
    public ResponseEntity<ApiResponse> getComingSoonMovies() {
        return getMoviesByStatus(Movie.MovieStatus.COMING_SOON);
    }
    public ResponseEntity<ApiResponse> getNowAndComingMovies() {
        // Lấy danh sách phim có status là NOW_SHOWING hoặc COMING_SOON
        List<Movie> movies = movieRepository.findByStatusIn(
                Arrays.asList(Movie.MovieStatus.NOW_SHOWING, Movie.MovieStatus.COMING_SOON)
        );

        // Map sang MovieResponse kèm danh sách type
        List<MovieResponse> movieResponses = movies.stream()
                .map(movie -> {
                    List<MovieType> movieTypes = movieTypeRepository.findByMovieMovieId(movie.getMovieId());
                    List<String> typeNames = movieTypes.stream()
                            .map(mt -> mt.getType().getName())
                            .collect(Collectors.toList());
                    return movieMapper.toDTOWithTypes(movie, typeNames);
                })
                .collect(Collectors.toList());

        return ResponseEntity.ok(new ApiResponse("Lấy danh sách phim đang chiếu và sắp chiếu thành công", movieResponses));
    }

    public ResponseEntity<ApiResponse> getPublicTypes() {
        var types = typeRepository.findAll()
                .stream()
                .map(t -> t.getName())
                .filter(Objects::nonNull)
                .distinct()
                .sorted()
                .toList();
        return ResponseEntity.ok(new ApiResponse("Lấy danh sách thể loại thành công", types));
    }

    public ResponseEntity<ApiResponse> searchAndFilterMovies(String keyword, String typesCsv) {
        String kw = keyword == null ? "" : keyword.trim();
        List<Movie> baseMovies;
        if (!kw.isEmpty()) {
            baseMovies = movieRepository.searchMovies(kw);
        } else {
            baseMovies = movieRepository.findAll();
        }

        List<Long> movieIds = baseMovies.stream()
                .map(Movie::getMovieId)
                .filter(Objects::nonNull)
                .toList();

        List<MovieType> allMovieTypes = movieTypeRepository.findByMovieMovieIdIn(movieIds);
        Map<Long, List<MovieType>> typesByMovieId = allMovieTypes.stream()
                .filter(mt -> mt.getMovie() != null && mt.getMovie().getMovieId() != null)
                .collect(Collectors.groupingBy(mt -> mt.getMovie().getMovieId()));

        Set<String> requestedTypes = typesCsv == null || typesCsv.isBlank()
                ? Set.of()
                : Arrays.stream(typesCsv.split(","))
                    .map(String::trim)
                    .filter(s -> !s.isEmpty())
                    .collect(Collectors.toSet());

        List<MovieResponse> responses = baseMovies.stream()
                .filter(m -> {
                    if (requestedTypes.isEmpty()) return true;
                    List<String> movieTypeNames = typesByMovieId.getOrDefault(m.getMovieId(), List.of())
                            .stream()
                            .map(mt -> mt.getType().getName())
                            .filter(Objects::nonNull)
                            .map(String::trim)
                            .toList();
                    // Áp dụng logic AND: phim phải chứa tất cả thể loại được chọn
                    return requestedTypes.stream().allMatch(movieTypeNames::contains);
                })
                .map(m -> {
                    List<String> typeNames = typesByMovieId.getOrDefault(m.getMovieId(), List.of())
                            .stream()
                            .map(mt -> mt.getType().getName())
                            .filter(Objects::nonNull)
                            .toList();
                    return movieMapper.toDTOWithTypes(m, typeNames);
                })
                .toList();

        return ResponseEntity.ok(new ApiResponse("Tìm kiếm/lọc phim thành công", responses));
    }
}
