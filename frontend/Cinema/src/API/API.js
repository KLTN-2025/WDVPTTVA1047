// Base API URL
export const BASE_URL = "http://localhost:8080/api";

// Cinema API endpoints
export const CINEMA_API = {
  // AUTHENTICATION
  REGISTER: `${BASE_URL}/auth/register`,
  LOGIN: `${BASE_URL}/auth/login`,
  LOGOUT: `${BASE_URL}/auth/logout`,
  VERIFY_OTP: `${BASE_URL}/auth/verify-otp`,
  FORGOT_PASSWORD: `${BASE_URL}/auth/forgot-password`,
  CHANGE_PASSWORD: `${BASE_URL}/auth/change-password`,
  UPDATE_BUYER_PROFILE: `${BASE_URL}/auth/update-profile`,
  LOGIN_FACEBOOK: `${BASE_URL}/auth/facebook`,
  LOGIN_FACEBOOK_CODE: `${BASE_URL}/auth/facebook/code`,
  LOGIN_GOOGLE: `${BASE_URL}/auth/google`,

  // Movies
  MOVIES: `${BASE_URL}/movies`,
  SEARCH_MOVIES: `${BASE_URL}/movies/search`,

  // Cinemas
  CINEMAS: `${BASE_URL}/cinemas`,

  // Showtimes
  SHOWTIMES: `${BASE_URL}/admin/createShowtime`,

  // Bookings
  BOOKINGS: `${BASE_URL}/bookings`,
  USER_BOOKINGS: `${BASE_URL}/bookings/my-bookings`,

  // Payments
  PAYMENTS: `${BASE_URL}/payments`,
  CONFIRM_PAYMENT: `${BASE_URL}/payments/confirm`,

  // Seats
  SEATS: `${BASE_URL}/seats`,
};

// Authentication API endpoints (keep existing)
export const AUTH_API = {
  REGISTER: `${BASE_URL}/auth/register`,
  LOGIN: `${BASE_URL}/auth/login`,
  LOGOUT: `${BASE_URL}/auth/logout`,
  VERIFY_OTP: `${BASE_URL}/auth/verify-otp`,
  RESEND_OTP: `${BASE_URL}/auth/resend-otp`,
  FORGOT_PASSWORD: `${BASE_URL}/auth/forgot-password`,
  RESET_PASSWORD: `${BASE_URL}/auth/reset-password`,
  CHANGE_PASSWORD: `${BASE_URL}/auth/change-password`,
  UPDATE_BUYER_PROFILE: `${BASE_URL}/auth/update-profile`,
  LOGIN_FACEBOOK: `${BASE_URL}/auth/facebook`,
  LOGIN_FACEBOOK_CODE: `${BASE_URL}/auth/facebook/code`,
  LOGIN_GOOGLE: `${BASE_URL}/auth/google`,
  ME: `${BASE_URL}/auth/me`,
};

// Admin API endpoints
export const ADMIN_API = {
  DASHBOARD: `${BASE_URL}/admin/dashboard`,
  STATISTICS: `${BASE_URL}/admin/statistics`,
  USERS: `${BASE_URL}/admin/users`,
  MOVIES: `${BASE_URL}/admin/getAllMovies`,
  CINEMAS: `${BASE_URL}/admin/cinemas`,
  BOOKINGS: `${BASE_URL}/admin/bookings`,
  TYPES: `${BASE_URL}/admin/movies/types`,
  SHOWTIMES: `${BASE_URL}/admin/showtimes`,
  CREATE_SHOWTIME: `${BASE_URL}/admin/createShowtime`,
  UPDATE_SHOWTIME_PRICE: (id) => `${BASE_URL}/admin/showtimes/${id}/price`,
  ROOMS: `${BASE_URL}/ticket/all_room`,
  DEFAULT_SHOWTIME_PRICE: `${BASE_URL}/admin/config/default-showtime-price`,
};

// Homepage API endpoints
export const HOMEPAGE_API = {
  NOW_SHOWING: `${BASE_URL}/homepage/movies/now-showing`,
  TYPES: `${BASE_URL}/homepage/types`,
  SEARCH_FILTER: `${BASE_URL}/homepage/movies/search-filter`,
};

// Image upload API
export const IMAGE_API = {
  UPLOAD: `${BASE_URL}/image/uploadImage`,
};
