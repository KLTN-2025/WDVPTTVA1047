package com.finalproject.cinema.mapper;

import com.finalproject.cinema.dto.response.MovieResponse;
import com.finalproject.cinema.dto.request.MovieRequest;
import com.finalproject.cinema.entity.Movie;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.stream.Collectors;

@Component
public class MovieMapper {
    
    public MovieResponse toDTO(Movie movie) {
        if (movie == null) {
            return null;
        }
        
        MovieResponse dto = new MovieResponse();
        dto.setMovieId(movie.getMovieId());
        dto.setMovieName(movie.getMovieName());
        dto.setDurationMin(movie.getDurationMin());
        dto.setReleaseDate(movie.getReleaseDate());
        dto.setNation(movie.getNation());
        dto.setManufacturer(movie.getManufacturer());
        dto.setDirector(movie.getDirector());
        dto.setActors(movie.getActors());
        dto.setMovieContent(movie.getMovieContent());
        dto.setPosterUrl(movie.getPosterUrl());
        dto.setTrailerUrl(movie.getTrailerUrl());
        dto.setStatus(movie.getStatus());
        dto.setCreatedAt(movie.getCreatedAt());
        dto.setUpdatedAt(movie.getUpdatedAt());
        
        return dto;
    }
    
    public MovieResponse toDTOWithTypes(Movie movie, List<String> types) {
        MovieResponse dto = toDTO(movie);
        if (dto != null) {
            dto.setTypes(types);
        }
        return dto;
    }
    
    public MovieResponse toDTOWithTypesAndIds(Movie movie, List<String> types, List<Long> typeIds) {
        MovieResponse dto = toDTO(movie);
        if (dto != null) {
            dto.setTypes(types);
            dto.setTypeIds(typeIds);
        }
        return dto;
    }
    
    public Movie toEntity(MovieRequest requestDTO) {
        if (requestDTO == null) {
            return null;
        }
        
        Movie movie = new Movie();
        movie.setMovieName(requestDTO.getMovieName());
        movie.setDurationMin(requestDTO.getDurationMin());
        movie.setReleaseDate(requestDTO.getReleaseDate());
        movie.setNation(requestDTO.getNation());
        movie.setManufacturer(requestDTO.getManufacturer());
        movie.setDirector(requestDTO.getDirector());
        movie.setActors(requestDTO.getActors());
        movie.setMovieContent(requestDTO.getMovieContent());
        movie.setPosterUrl(requestDTO.getPosterUrl());
        movie.setTrailerUrl(requestDTO.getTrailerUrl());
        movie.setStatus(requestDTO.getStatus() != null ? requestDTO.getStatus() : Movie.MovieStatus.COMING_SOON);
        
        return movie;
    }
    
    public void updateEntityFromDTO(Movie movie, MovieRequest requestDTO) {
        if (movie == null || requestDTO == null) {
            return;
        }
        
        movie.setMovieName(requestDTO.getMovieName());
        movie.setDurationMin(requestDTO.getDurationMin());
        movie.setReleaseDate(requestDTO.getReleaseDate());
        movie.setNation(requestDTO.getNation());
        movie.setManufacturer(requestDTO.getManufacturer());
        movie.setDirector(requestDTO.getDirector());
        movie.setActors(requestDTO.getActors());
        movie.setMovieContent(requestDTO.getMovieContent());
        movie.setPosterUrl(requestDTO.getPosterUrl());
        movie.setTrailerUrl(requestDTO.getTrailerUrl());
        if (requestDTO.getStatus() != null) {
            movie.setStatus(requestDTO.getStatus());
        }
    }
    
    public List<MovieResponse> toDTOList(List<Movie> movies) {
        if (movies == null) {
            return null;
        }
        
        return movies.stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }
}
