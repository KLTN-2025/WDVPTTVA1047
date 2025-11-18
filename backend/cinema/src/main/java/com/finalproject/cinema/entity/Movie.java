package com.finalproject.cinema.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "movies")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Movie {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "movie_id")
    private Long movieId;
    
    @Column(name = "movie_name", nullable = false)
    private String movieName;
    
    @Column(name = "duration_min", nullable = false)
    private Integer durationMin;
    
    @Column(name = "release_date")
    private LocalDate releaseDate;
    
    @Column(name = "nation")
    private String nation;
    
    @Column(name = "manufacturer")
    private String manufacturer;
    
    @Column(name = "director")
    private String director;
    
    @Column(name = "actors", columnDefinition = "TEXT")
    private String actors;
    
    @Column(name = "movie_content", columnDefinition = "LONGTEXT")
    private String movieContent;
    
    @Column(name = "poster_url")
    private String posterUrl;
    
    @Column(name = "trailer_url")
    private String trailerUrl;
    
    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false)
    private MovieStatus status = MovieStatus.COMING_SOON;
    
    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;
    
    @UpdateTimestamp
    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;
    
    public enum MovieStatus {
        COMING_SOON, NOW_SHOWING, ARCHIVED
    }
}
