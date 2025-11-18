import axios from 'axios';
import Cookies from 'js-cookie';
import { CINEMA_API, BASE_URL } from '../API/API';

// Get all cinemas
export const getAllCinemas = async () => {
  try {
    const response = await axios.get(CINEMA_API.CINEMAS);
    return {
      success: true,
      data: response.data.data,
      message: 'Lấy danh sách rạp chiếu thành công!',
      status: response.status
    };
  } catch (error) {
    console.error('Get cinemas error:', error);
    return {
      success: false,
      message: error.response?.data?.message || 'Có lỗi xảy ra khi lấy danh sách rạp chiếu',
      status: error.response?.status || 500
    };
  }
};

// Get cinema by ID
export const getCinemaById = async (cinemaId) => {
  try {
    const response = await axios.get(`${CINEMA_API.CINEMAS}/${cinemaId}`);
    return {
      success: true,
      data: response.data.data,
      message: 'Lấy thông tin rạp chiếu thành công!',
      status: response.status
    };
  } catch (error) {
    console.error('Get cinema by ID error:', error);
    return {
      success: false,
      message: error.response?.data?.message || 'Không tìm thấy rạp chiếu',
      status: error.response?.status || 404
    };
  }
};

// Get cinemas by location
export const getCinemasByLocation = async (location) => {
  try {
    const response = await axios.get(`${CINEMA_API.CINEMAS}/location`, {
      params: { location }
    });
    return {
      success: true,
      data: response.data.data,
      message: 'Lấy danh sách rạp chiếu theo địa điểm thành công!',
      status: response.status
    };
  } catch (error) {
    console.error('Get cinemas by location error:', error);
    return {
      success: false,
      message: error.response?.data?.message || 'Có lỗi xảy ra khi tìm rạp chiếu',
      status: error.response?.status || 500
    };
  }
};

// Get cinema halls
export const getCinemaHalls = async (cinemaId) => {
  try {
    const response = await axios.get(`${CINEMA_API.CINEMAS}/${cinemaId}/halls`);
    return {
      success: true,
      data: response.data.data,
      message: 'Lấy danh sách phòng chiếu thành công!',
      status: response.status
    };
  } catch (error) {
    console.error('Get cinema halls error:', error);
    return {
      success: false,
      message: error.response?.data?.message || 'Có lỗi xảy ra khi lấy thông tin phòng chiếu',
      status: error.response?.status || 500
    };
  }
};

// Get all rooms
export const getAllRooms = async () => {
  try {
    const response = await axios.get(`${BASE_URL}/ticket/rooms`, {
      headers: {
        'Content-Type': 'application/json'
      }
    });
    return {
      success: true,
      data: response.data.data,
      message: response.data.message || 'Lấy danh sách phòng chiếu thành công',
      status: response.status
    };
  } catch (error) {
    console.error('Get all rooms error:', error);
    return {
      success: false,
      message: error.response?.data?.message || 'Có lỗi xảy ra khi lấy danh sách phòng chiếu',
      data: null,
      status: error.response?.status || 500
    };
  }
};
