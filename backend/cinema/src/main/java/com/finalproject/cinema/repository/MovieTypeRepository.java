package com.finalproject.cinema.repository;

import com.finalproject.cinema.entity.MovieType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface MovieTypeRepository extends JpaRepository<MovieType, Long> {
    List<MovieType> findByMovieMovieId(Long movieId);
    List<MovieType> findByTypeTypeId(Long typeId);
    void deleteByMovieMovieId(Long movieId);
    List<MovieType> findByMovieMovieIdIn(List<Long> movieIds);
}
