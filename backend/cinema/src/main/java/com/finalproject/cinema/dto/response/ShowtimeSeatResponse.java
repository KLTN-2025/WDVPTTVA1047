package com.finalproject.cinema.dto.response;

import com.finalproject.cinema.entity.ShowtimeSeat;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ShowtimeSeatResponse {
    private Long showtimeId;
    private Long seatId;
    private ShowtimeSeat.SeatStatus status;
    private BigDecimal price;
    
    // Thông tin bổ sung từ Seat
    private Long roomId;
    private Integer rowIndex;
    private Integer colIndex;
    private String seatType;
    private BigDecimal priceModifier;
    
    // Thông tin bổ sung từ Showtime
    private String movieName;
    private String roomName;
    private String seatCode; // Có thể là "A1", "B2", etc.
}
