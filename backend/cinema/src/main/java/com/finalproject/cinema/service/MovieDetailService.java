package com.finalproject.cinema.service;

import com.finalproject.cinema.dto.response.ApiResponse;
import com.finalproject.cinema.dto.response.MovieResponse;
import com.finalproject.cinema.entity.Movie;
import com.finalproject.cinema.entity.MovieType;
import com.finalproject.cinema.mapper.MovieMapper;
import com.finalproject.cinema.repository.MovieRepository;
import com.finalproject.cinema.repository.MovieTypeRepository;
import com.finalproject.cinema.repository.ShowtimeRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class MovieDetailService {
    @Autowired
    private MovieRepository movieRepository;
    
    @Autowired
    private MovieTypeRepository movieTypeRepository;
    
    @Autowired
    private MovieMapper movieMapper;
    
    @Autowired
    private ShowtimeRepository showtimeRepository;

    public ResponseEntity<ApiResponse> getMovieDetail(Long id) {
        return movieRepository.findById(id)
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
                    
                    // Thêm thống kê số suất chiếu (optional - có thể thêm vào DTO nếu cần)
                    long showtimeCount = showtimeRepository.findByMovieMovieId(movie.getMovieId()).size();
                    
                    return ResponseEntity.ok(new ApiResponse("Lấy chi tiết phim thành công", movieResponse));
                })
                .orElse(ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(new ApiResponse("Không tìm thấy phim với ID: " + id, null)));
    }
}
