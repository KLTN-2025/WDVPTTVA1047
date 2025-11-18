import axios from 'axios';
import Cookies from 'js-cookie';
import { BASE_URL } from '../API/API';

const getToken = () => {
  return Cookies.get('token');
};

// Get user profile
export const getUserProfile = async () => {
  try {
    const token = getToken();
    if (!token) {
      return {
        success: false,
        message: 'Vui lòng đăng nhập',
        data: null
      };
    }

    const response = await axios.get(`${BASE_URL}/users/profile`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });

    return {
      success: true,
      data: response.data.data,
      message: response.data.message,
      status: response.status
    };
  } catch (error) {
    console.error('Get user profile error:', error);
    return {
      success: false,
      message: error.response?.data?.message || 'Có lỗi xảy ra khi lấy thông tin người dùng',
      data: null,
      status: error.response?.status
    };
  }
};

// Update user profile
export const updateUserProfile = async (profileData) => {
  try {
    const token = getToken();
    if (!token) {
      return {
        success: false,
        message: 'Vui lòng đăng nhập',
        data: null
      };
    }

    const response = await axios.put(`${BASE_URL}/users/profile`, profileData, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });

    return {
      success: true,
      data: response.data.data,
      message: response.data.message,
      status: response.status
    };
  } catch (error) {
    console.error('Update user profile error:', error);
    return {
      success: false,
      message: error.response?.data?.message || 'Có lỗi xảy ra khi cập nhật thông tin',
      data: null,
      status: error.response?.status
    };
  }
};
