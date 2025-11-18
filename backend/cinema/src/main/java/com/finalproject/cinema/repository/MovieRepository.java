package com.finalproject.cinema.repository;

import com.finalproject.cinema.entity.Movie;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Collection;
import java.util.List;

@Repository
public interface MovieRepository extends JpaRepository<Movie, Long> {
    List<Movie> findByStatus(Movie.MovieStatus status);
    
    @Query("SELECT m FROM Movie m WHERE m.movieName LIKE %:keyword% OR m.movieContent LIKE %:keyword%")
    List<Movie> searchMovies(@Param("keyword") String keyword);

    long countByStatus(Movie.MovieStatus status);

    List<Movie> findByStatusIn(Collection<Movie.MovieStatus> statuses);


}
