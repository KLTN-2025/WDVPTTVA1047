import axios from 'axios';
import Cookies from 'js-cookie';
import { CINEMA_API } from '../API/API';

// Create booking
export const createBooking = async (bookingData) => {
  try {
    const token = Cookies.get('token');
    
    if (!token) {
      return {
        success: false,
        message: 'Vui lòng đăng nhập để đặt vé',
        status: 401
      };
    }

    console.log('Creating booking with data:', bookingData);
    const response = await axios.post('http://localhost:8080/api/bookings', bookingData, {
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      }
    });
    
    console.log('Booking created successfully:', response.data);
    return {
      success: true,
      data: response.data.data,
      message: 'Đặt vé thành công!',
      status: response.status
    };
  } catch (error) {
    console.error('Create booking error:', error);
    console.error('Error response:', error.response?.data);
    return {
      success: false,
      message: error.response?.data?.message || 'Có lỗi xảy ra khi đặt vé',
      status: error.response?.status || 500
    };
  }
};

// Get user bookings
export const getUserBookings = async () => {
  try {
    const token = Cookies.get('token');
    
    if (!token) {
      return {
        success: false,
        message: 'Vui lòng đăng nhập để xem lịch sử đặt vé',
        status: 401
      };
    }

    const response = await axios.get(CINEMA_API.USER_BOOKINGS, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    
    return {
      success: true,
      data: response.data.data,
      message: 'Lấy lịch sử đặt vé thành công!',
      status: response.status
    };
  } catch (error) {
    console.error('Get user bookings error:', error);
    return {
      success: false,
      message: error.response?.data?.message || 'Có lỗi xảy ra khi lấy lịch sử đặt vé',
      status: error.response?.status || 500
    };
  }
};

// Cancel booking
export const cancelBooking = async (bookingId) => {
  try {
    const token = Cookies.get('token');
    
    if (!token) {
      return {
        success: false,
        message: 'Vui lòng đăng nhập để hủy vé',
        status: 401
      };
    }

    const response = await axios.delete(`${CINEMA_API.BOOKINGS}/${bookingId}`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    
    return {
      success: true,
      data: response.data.data,
      message: 'Hủy vé thành công!',
      status: response.status
    };
  } catch (error) {
    console.error('Cancel booking error:', error);
    return {
      success: false,
      message: error.response?.data?.message || 'Có lỗi xảy ra khi hủy vé',
      status: error.response?.status || 500
    };
  }
};

// Get available seats
export const getAvailableSeats = async (showtimeId) => {
  try {
    const response = await axios.get(`${CINEMA_API.SHOWTIMES}/${showtimeId}/seats`);
    return {
      success: true,
      data: response.data.data,
      message: 'Lấy thông tin ghế trống thành công!',
      status: response.status
    };
  } catch (error) {
    console.error('Get available seats error:', error);
    return {
      success: false,
      message: error.response?.data?.message || 'Có lỗi xảy ra khi lấy thông tin ghế',
      status: error.response?.status || 500
    };
  }
};

// Get seat matrix for showtime
export const getSeatMatrix = async (showtimeId) => {
  try {
    console.log('Getting seat matrix for showtime ID:', showtimeId);
    const url = `http://localhost:8080/api/bookings/showtimes/${showtimeId}/seats`;

    const response = await axios.get(url, {
      headers: {
        'Content-Type': 'application/json'
      }
    });
    
    console.log('Seat matrix response:', response.data);
    
    return {
      success: true,
      data: response.data.data,
      message: response.data.message || 'Lấy ma trận ghế thành công'
    };
  } catch (error) {
    console.error('Get seat matrix error:', error);
    console.error('Error response:', error.response?.data);
    console.error('Error status:', error.response?.status);
    
    return {
      success: false,
      message: error.response?.data?.message || 'Có lỗi xảy ra khi lấy ma trận ghế',
      data: null
    };
  }
};

// Get movie showtimes
export const getMovieShowtimes = async (movieId) => {
  try {
    console.log('Getting showtimes for movie ID:', movieId);
    const url = `http://localhost:8080/api/bookings/movies/${movieId}/showtimes`;

    const response = await axios.get(url, {
      headers: {
        'Content-Type': 'application/json'
      }
    });
    
    console.log('Movie showtimes response:', response.data);
    
    return {
      success: true,
      data: response.data.data,
      message: response.data.message || 'Lấy danh sách suất chiếu thành công'
    };
  } catch (error) {
    console.error('Get movie showtimes error:', error);
    console.error('Error response:', error.response?.data);
    console.error('Error status:', error.response?.status);
    
    return {
      success: false,
      message: error.response?.data?.message || 'Có lỗi xảy ra khi lấy danh sách suất chiếu',
      data: null
    };
  }
};