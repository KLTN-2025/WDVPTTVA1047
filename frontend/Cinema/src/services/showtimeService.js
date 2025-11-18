import axios from "axios";
import { getToken } from "./authService";
import { BASE_URL, ADMIN_API } from "../API/API";

// Get all showtimes
export const getAllShowtimes = async () => {
  try {
    const token = getToken();

    if (!token) {
      return {
        success: false,
        message: "Không tìm thấy token xác thực",
        data: null,
      };
    }

    const response = await axios.get(ADMIN_API.SHOWTIMES, {
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      params: { page: 0, size: 100 },
    });

    const data = response.data?.data?.content || response.data?.data || [];

    return {
      success: true,
      data,
      message: response.data?.message || "Lấy danh sách suất chiếu thành công",
    };
  } catch (error) {
    console.error("Get all showtimes error:", error);

    return {
      success: false,
      message:
        error.response?.data?.message ||
        "Có lỗi xảy ra khi lấy danh sách suất chiếu",
      data: null,
    };
  }
};

// Add new showtime
export const addShowtime = async (showtimeData) => {
  try {
    const token = getToken();

    if (!token) {
      return {
        success: false,
        message: "Không tìm thấy token xác thực",
        data: null,
      };
    }

    console.log("Adding showtime with data:", showtimeData);
    const response = await axios.post(ADMIN_API.CREATE_SHOWTIME, showtimeData, {
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    });

    return {
      success: true,
      data: response.data.data || response.data,
      message: response.data.message || "Thêm suất chiếu thành công",
    };
  } catch (error) {
    console.error("Add showtime error:", error);
    console.error("Error response:", error.response?.data);
    console.error("Error status:", error.response?.status);

    return {
      success: false,
      message:
        error.response?.data?.message || "Có lỗi xảy ra khi thêm suất chiếu",
      data: null,
    };
  }
};

// Update showtime info
export const updateShowtime = async (showtimeId, payload) => {
  try {
    const token = getToken();
    if (!token) {
      return { success: false, message: "Không tìm thấy token xác thực", data: null };
    }
    const response = await axios.put(`${ADMIN_API.SHOWTIMES}/${showtimeId}`, payload, {
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    });
    return {
      success: true,
      data: response.data?.data,
      message: response.data?.message || "Cập nhật suất chiếu thành công",
    };
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.message || "Cập nhật suất chiếu thất bại",
      data: null,
    };
  }
};

// Delete showtime
export const deleteShowtime = async (showtimeId) => {
  try {
    const token = getToken();
    if (!token) {
      return { success: false, message: "Không tìm thấy token xác thực", data: null };
    }
    const response = await axios.delete(`${ADMIN_API.SHOWTIMES}/${showtimeId}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return {
      success: true,
      data: response.data?.data,
      message: response.data?.message || "Xóa suất chiếu thành công",
    };
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.message || "Xóa suất chiếu thất bại",
      data: null,
    };
  }
};
// Update showtime base price
export const updateShowtimePrice = async (showtimeId, basePrice) => {
  try {
    const token = getToken();
    if (!token) {
      return { success: false, message: "Không tìm thấy token xác thực", data: null };
    }
    const response = await axios.put(
      ADMIN_API.UPDATE_SHOWTIME_PRICE(showtimeId),
      null,
      {
        headers: { Authorization: `Bearer ${token}` },
        params: { basePrice },
      }
    );
    return {
      success: true,
      data: response.data?.data,
      message: response.data?.message || "Cập nhật giá thành công",
    };
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.message || "Cập nhật giá thất bại",
      data: null,
    };
  }
};

// Get all movies for showtime selection
export const getMoviesForShowtime = async () => {
  try {
    const token = getToken();

    if (!token) {
      return {
        success: false,
        message: "Không tìm thấy token xác thực",
        data: null,
      };
    }

    const response = await axios.get(ADMIN_API.MOVIES, {
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    });

    return {
      success: true,
      data: response.data.data,
      message: response.data.message || "Lấy danh sách phim thành công",
    };
  } catch (error) {
    console.error("Get movies for showtime error:", error);

    return {
      success: false,
      message:
        error.response?.data?.message || "Có lỗi xảy ra khi lấy danh sách phim",
      data: null,
    };
  }
};

// Get all rooms for showtime selection
export const getRoomsForShowtime = async () => {
  try {
    const token = getToken();

    if (!token) {
      return {
        success: false,
        message: "Không tìm thấy token xác thực",
        data: null,
      };
    }

    console.log("Getting rooms from:", ADMIN_API.ROOMS);

    const response = await axios.get(ADMIN_API.ROOMS, {
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    });

    console.log("Rooms response:", response.data);

    return {
      success: true,
      data: response.data.data || response.data,
      message: response.data.message || "Lấy danh sách phòng thành công",
    };
  } catch (error) {
    console.error("Get rooms for showtime error:", error);
    console.error("Error response:", error.response?.data);
    console.error("Error status:", error.response?.status);

    return {
      success: false,
      message:
        error.response?.data?.message ||
        "Có lỗi xảy ra khi lấy danh sách phòng",
      data: null,
    };
  }
};
