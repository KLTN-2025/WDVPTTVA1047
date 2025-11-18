package com.finalproject.cinema.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Entity
@Table(name = "seat_types")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class SeatType {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "seat_type_id")
    private Long seatTypeId;
    
    @Enumerated(EnumType.STRING)
    @Column(name = "code", nullable = false, unique = true)
    private SeatTypeCode code;
    
    @Column(name = "name", nullable = false)
    private String name;
    
    @Column(name = "price_modifier", nullable = false, precision = 10, scale = 2)
    private BigDecimal priceModifier = BigDecimal.ZERO;
    
    public enum SeatTypeCode {
        STANDARD, VIP, COUPLE, ACCESSIBLE
    }
}
