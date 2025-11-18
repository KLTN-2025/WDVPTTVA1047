package com.finalproject.cinema.dto.response;

import com.finalproject.cinema.entity.Movie;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class MovieResponse {
    private Long movieId;
    private String movieName;
    private Integer durationMin;
    private LocalDate releaseDate;
    private String nation;
    private String manufacturer;
    private String director;
    private String actors;
    private String movieContent;
    private String posterUrl;
    private String trailerUrl;
    private Movie.MovieStatus status;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private List<String> types; // Danh sách thể loại phim
    private List<Long> typeIds; // Danh sách ID thể loại phim
    private Double rating; // Đánh giá phim (có thể null nếu chưa có đánh giá)
}
