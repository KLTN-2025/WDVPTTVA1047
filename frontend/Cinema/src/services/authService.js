import axios from "axios";
import Cookies from "js-cookie";
import { AUTH_API } from "../API/API";

// Register user
export const register = async (userData) => {
  try {
    const requestBody = {
      email: userData.email.trim().toLowerCase(),
      password: userData.password,
    };

    const response = await axios.post(AUTH_API.REGISTER, requestBody, {
      headers: {
        "Content-Type": "application/json",
      },
    });

    return {
      success: true,
      data: response.data.data,
      message: response.data.message,
      status: response.status,
    };
  } catch (error) {
    console.error("Registration error:", error);

    return {
      success: false,
      message: error.response?.data?.message || "Có lỗi xảy ra khi đăng ký",
      data: error.response?.data?.data,
      status: error.response?.status,
    };
  }
};

// Login user
export const login = async (userData) => {
  try {
    const requestBody = {
      email: userData.email.trim().toLowerCase(),
      password: userData.password,
    };

    const response = await axios.post(AUTH_API.LOGIN, requestBody, {
      headers: {
        "Content-Type": "application/json",
      },
    });

    // Save token to cookies if login successful
    if (response.data.data) {
      Cookies.set("token", response.data.data, {
        expires: 7, // 7 days
        secure: false, // Set to true in production with HTTPS
        sameSite: "strict",
      });
    }

    return {
      success: true,
      data: response.data.data,
      message: response.data.message,
      status: response.status,
    };
  } catch (error) {
    console.error("Login error:", error);

    return {
      success: false,
      message: error.response?.data?.message || "Có lỗi xảy ra khi đăng nhập",
      data: error.response?.data?.data,
      status: error.response?.status,
    };
  }
};

// Verify OTP
export const verifyOTP = async (email, otp) => {
  try {
    // Validate email and otp before making request
    if (!email || !email.trim()) {
      throw new Error("Email không được để trống");
    }

    if (!otp || !otp.trim()) {
      throw new Error("OTP không được để trống");
    }

    const response = await axios.post(AUTH_API.VERIFY_OTP, null, {
      params: {
        email: email.trim().toLowerCase(),
        otp: otp.trim(),
      },
      headers: {
        "Content-Type": "application/json",
      },
    });

    return {
      success: true,
      data: response.data.data,
      message: response.data.message,
      status: response.status,
    };
  } catch (error) {
    console.error("OTP verification error:", error);

    return {
      success: false,
      message:
        error.message ||
        error.response?.data?.message ||
        "Có lỗi xảy ra khi xác thực OTP",
      data: error.response?.data?.data,
      status: error.response?.status,
    };
  }
};

// Resend OTP
export const resendOTP = async (email) => {
  try {
    // Validate email before making request
    if (!email || !email.trim()) {
      throw new Error("Email không được để trống");
    }

    const response = await axios.post(AUTH_API.RESEND_OTP, null, {
      params: {
        email: email.trim().toLowerCase(),
      },
      headers: {
        "Content-Type": "application/json",
      },
    });

    return {
      success: true,
      data: response.data.data,
      message: response.data.message,
      status: response.status,
    };
  } catch (error) {
    console.error("Resend OTP error:", error);

    return {
      success: false,
      message:
        error.message ||
        error.response?.data?.message ||
        "Có lỗi xảy ra khi gửi lại OTP",
      data: error.response?.data?.data,
      status: error.response?.status,
    };
  }
};

// Get current user information
export const getCurrentUser = async () => {
  try {
    const token = getToken();
    if (!token) {
      return {
        success: false,
        message: "Không tìm thấy token",
        data: null,
      };
    }

    const response = await axios.get(AUTH_API.ME, {
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    });

    return {
      success: true,
      data: response.data.data,
      message: response.data.message,
      status: response.status,
    };
  } catch (error) {
    console.error("Get current user error:", error);

    return {
      success: false,
      message:
        error.response?.data?.message || "Có lỗi xảy ra khi lấy thông tin user",
      data: null,
      status: error.response?.status,
    };
  }
};

// Get token from cookies
export const getToken = () => {
  return Cookies.get("token");
};

// Get user info from cookies
export const getUserInfo = () => {
  const userInfo = Cookies.get("user_info");
  try {
    return userInfo ? JSON.parse(userInfo) : null;
  } catch (error) {
    console.error("Error parsing user info:", error);
    return null;
  }
};

// Check if user is authenticated
export const isAuthenticated = () => {
  const token = getToken();
  return !!token;
};

// Logout user (with redirect)
export const logout = () => {
  Cookies.remove("token");
  // Optionally redirect to login page
  window.location.href = "/auth";
};

// Logout user (without redirect)
export const logoutWithoutRedirect = () => {
  Cookies.remove("token");
  // Just remove token, don't redirect
};

// Forgot password - send OTP to email
export const forgotPassword = async (email) => {
  try {
    if (!email || !email.trim()) {
      throw new Error("Email không được để trống");
    }

    const response = await axios.post(AUTH_API.FORGOT_PASSWORD, null, {
      params: {
        email: email.trim().toLowerCase(),
      },
      headers: {
        "Content-Type": "application/json",
      },
    });

    return {
      success: true,
      data: response.data.data,
      message: response.data.message,
      status: response.status,
    };
  } catch (error) {
    console.error("Forgot password error:", error);

    return {
      success: false,
      message:
        error.message ||
        error.response?.data?.message ||
        "Có lỗi xảy ra khi gửi OTP",
      data: error.response?.data?.data,
      status: error.response?.status,
    };
  }
};

// Reset password - verify OTP and set new password
export const resetPassword = async (email, otp, newPassword) => {
  try {
    if (!email || !email.trim()) {
      throw new Error("Email không được để trống");
    }

    if (!otp || !otp.trim()) {
      throw new Error("OTP không được để trống");
    }

    if (!newPassword || !newPassword.trim()) {
      throw new Error("Mật khẩu mới không được để trống");
    }

    const requestBody = {
      email: email.trim().toLowerCase(),
      otp: otp.trim(),
      newPassword: newPassword.trim(),
    };

    const response = await axios.post(AUTH_API.RESET_PASSWORD, requestBody, {
      headers: {
        "Content-Type": "application/json",
      },
    });

    return {
      success: true,
      data: response.data.data,
      message: response.data.message,
      status: response.status,
    };
  } catch (error) {
    console.error("Reset password error:", error);

    return {
      success: false,
      message:
        error.message ||
        error.response?.data?.message ||
        "Có lỗi xảy ra khi đặt lại mật khẩu",
      data: error.response?.data?.data,
      status: error.response?.status,
    };
  }
};

// Change password - for authenticated users
export const changePassword = async (
  oldPassword,
  newPassword,
  confirmPassword
) => {
  try {
    const token = getToken();
    if (!token) {
      throw new Error("Bạn cần đăng nhập để đổi mật khẩu");
    }

    if (!oldPassword || !oldPassword.trim()) {
      throw new Error("Mật khẩu cũ không được để trống");
    }

    if (!newPassword || !newPassword.trim()) {
      throw new Error("Mật khẩu mới không được để trống");
    }

    if (!confirmPassword || !confirmPassword.trim()) {
      throw new Error("Xác nhận mật khẩu không được để trống");
    }

    if (newPassword !== confirmPassword) {
      throw new Error("Mật khẩu mới và xác nhận mật khẩu không khớp");
    }

    const requestBody = {
      oldPassword: oldPassword.trim(),
      newPassword: newPassword.trim(),
      confirmPassword: confirmPassword.trim(),
    };

    const response = await axios.post(AUTH_API.CHANGE_PASSWORD, requestBody, {
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });

    return {
      success: true,
      data: response.data.data,
      message: response.data.message,
      status: response.status,
    };
  } catch (error) {
    console.error("Change password error:", error);

    // Handle validation errors from backend
    if (error.response?.status === 400 && error.response?.data?.data) {
      // Backend returns validation errors as an object with field names as keys
      const validationErrors = error.response.data.data;
      if (typeof validationErrors === "object") {
        // Get first error message or combine all
        const errorMessages = Object.values(validationErrors);
        const errorMessage =
          errorMessages.length > 0
            ? errorMessages[0]
            : error.response?.data?.message || "Dữ liệu không hợp lệ";

        return {
          success: false,
          message: errorMessage,
          data: validationErrors, // Return validation errors object for field-specific display
          status: error.response?.status,
        };
      }
    }

    return {
      success: false,
      message:
        error.message ||
        error.response?.data?.message ||
        "Có lỗi xảy ra khi đổi mật khẩu",
      data: error.response?.data?.data,
      status: error.response?.status,
    };
  }
};
