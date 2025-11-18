import axios from 'axios';
import Cookies from 'js-cookie';
import { BASE_URL } from '../API/API';

const getToken = () => {
  return Cookies.get('token');
};

// Get payment link for a booking
export const getPaymentLink = async (bookingId) => {
  try {
    const token = getToken();
    if (!token) {
      return {
        success: false,
        message: 'Vui lòng đăng nhập',
        data: null
      };
    }

    const baseUrl = window.location.origin;
    const returnUrl = `${baseUrl}/payment/success?bookingId=${bookingId}`;
    const cancelUrl = `${baseUrl}/payment/cancel?bookingId=${bookingId}`;

    const response = await axios.post(
      `${BASE_URL}/payments/links/auto?bookingId=${bookingId}&returnUrl=${encodeURIComponent(returnUrl)}&cancelUrl=${encodeURIComponent(cancelUrl)}`,
      {},
      {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      }
    );

    return {
      success: true,
      data: response.data,
      message: 'Lấy link thanh toán thành công',
      status: response.status
    };
  } catch (error) {
    console.error('Get payment link error:', error);
    return {
      success: false,
      message: error.response?.data?.message || 'Có lỗi xảy ra khi lấy link thanh toán',
      data: null,
      status: error.response?.status
    };
  }
};

// Confirm payment after successful payment
export const confirmPayment = async (bookingId) => {
  try {
    const token = getToken();
    if (!token) {
      return {
        success: false,
        message: 'Vui lòng đăng nhập',
        data: null
      };
    }

    const response = await axios.post(
      `${BASE_URL}/payments/confirm?bookingId=${bookingId}`,
      {},
      {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      }
    );

    return {
      success: true,
      data: response.data.data,
      message: response.data.message || 'Xác nhận thanh toán thành công',
      status: response.status
    };
  } catch (error) {
    console.error('Confirm payment error:', error);
    return {
      success: false,
      message: error.response?.data?.message || 'Có lỗi xảy ra khi xác nhận thanh toán',
      data: null,
      status: error.response?.status
    };
  }
};

