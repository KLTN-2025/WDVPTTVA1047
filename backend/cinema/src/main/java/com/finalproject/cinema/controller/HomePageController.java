package com.finalproject.cinema.controller;

import com.finalproject.cinema.dto.response.ApiResponse;
import com.finalproject.cinema.service.HomePageService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("api/homepage")
public class HomePageController {
    @Autowired
    private HomePageService homePageService;
    @GetMapping("/movies/now-showing")
    public ResponseEntity<ApiResponse> getNowAndComingMovies() {
        return homePageService.getNowAndComingMovies();
    }

    @GetMapping("/types")
    public ResponseEntity<ApiResponse> getPublicTypes() {
        return homePageService.getPublicTypes();
    }

    @GetMapping("/movies/search-filter")
    public ResponseEntity<ApiResponse> searchAndFilterMovies(
            @RequestParam(value = "keyword", required = false) String keyword,
            @RequestParam(value = "types", required = false) String typesCsv
    ) {
        return homePageService.searchAndFilterMovies(keyword, typesCsv);
    }
}
