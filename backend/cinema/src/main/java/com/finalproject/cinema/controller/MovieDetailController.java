package com.finalproject.cinema.controller;

import com.finalproject.cinema.dto.response.ApiResponse;
import com.finalproject.cinema.service.HomePageService;
import com.finalproject.cinema.service.MovieDetailService;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/movie-detail")
@RequiredArgsConstructor
public class MovieDetailController {
    @Autowired
    private MovieDetailService movieDetailService;
    @GetMapping("/movies/{id}")
    public  ResponseEntity<ApiResponse> getNowAndComingMovies(@PathVariable Long id) {
        return movieDetailService.getMovieDetail(id);
    }
}
