package com.finalproject.cinema.dto.request;

import com.finalproject.cinema.entity.Movie;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

import java.time.LocalDate;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class MovieRequest {
    @NotBlank(message = "Tên phim không được để trống")
    private String movieName;
    
    @NotNull(message = "Thời lượng không được để trống")
    @Positive(message = "Thời lượng phải là số dương")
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
    private List<Long> typeIds;
}
