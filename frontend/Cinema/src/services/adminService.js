import axios from "axios";
import Cookies from "js-cookie";

export const getOverviewStats = async () => {
  try {
    const token = Cookies.get("token");
    const res = await axios.get(
      "http://localhost:8080/api/admin/stats/overview",
      {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      }
    );
    return { success: true, data: res.data.data };
  } catch (e) {
    return {
      success: false,
      message: e.response?.data?.message || "Không lấy được thống kê",
    };
  }
};

export const getMovieStats = async (movieId) => {
  try {
    const token = Cookies.get("token");
    const res = await axios.get(
      `http://localhost:8080/api/admin/movies/${movieId}/stats`,
      {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      }
    );
    return { success: true, data: res.data.data };
  } catch (e) {
    return {
      success: false,
      message: e.response?.data?.message || "Không lấy được thống kê phim",
    };
  }
};

export const getDefaultShowtimePrice = async () => {
  try {
    const token = Cookies.get("token");
    const res = await axios.get(
      "http://localhost:8080/api/admin/config/default-showtime-price",
      {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      }
    );
    return { success: true, data: res.data.data };
  } catch (e) {
    return {
      success: false,
      message: e.response?.data?.message || "Không lấy được giá mặc định",
    };
  }
};

export const updateDefaultShowtimePrice = async (price) => {
  try {
    const token = Cookies.get("token");
    const res = await axios.put(
      "http://localhost:8080/api/admin/config/default-showtime-price",
      null,
      {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        params: { price },
      }
    );
    return {
      success: true,
      data: res.data.data,
      message: res.data.message || "Cập nhật giá mặc định thành công",
    };
  } catch (e) {
    return {
      success: false,
      message: e.response?.data?.message || "Cập nhật giá mặc định thất bại",
    };
  }
};

// Revenue APIs
export const getRevenueOverview = async (year = new Date().getFullYear()) => {
  try {
    const token = Cookies.get("token");
    const res = await axios.get(
      "http://localhost:8080/api/admin/revenue/overview",
      {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        params: { year },
      }
    );
    return { success: true, data: res.data.data };
  } catch (e) {
    return {
      success: false,
      message:
        e.response?.data?.message || "Không lấy được tổng quan doanh thu",
    };
  }
};

export const getRevenueChart = async (
  period = "tháng",
  year = new Date().getFullYear()
) => {
  try {
    const token = Cookies.get("token");
    const res = await axios.get(
      "http://localhost:8080/api/admin/revenue/chart",
      {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        params: { period, year },
      }
    );
    return { success: true, data: res.data.data };
  } catch (e) {
    return {
      success: false,
      message: e.response?.data?.message || "Không lấy được dữ liệu biểu đồ",
    };
  }
};

export const getTopMoviesRevenue = async (
  year = new Date().getFullYear(),
  limit = 5
) => {
  try {
    const token = Cookies.get("token");
    const res = await axios.get(
      "http://localhost:8080/api/admin/revenue/top-movies",
      {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        params: { year, limit },
      }
    );
    return { success: true, data: res.data.data };
  } catch (e) {
    return {
      success: false,
      message:
        e.response?.data?.message || "Không lấy được top phim doanh thu cao",
    };
  }
};

export const getRevenueByRoom = async (year = new Date().getFullYear()) => {
  try {
    const token = Cookies.get("token");
    const res = await axios.get(
      "http://localhost:8080/api/admin/revenue/by-room",
      {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        params: { year },
      }
    );
    return { success: true, data: res.data.data };
  } catch (e) {
    return {
      success: false,
      message: e.response?.data?.message || "Không lấy được doanh thu theo rạp",
    };
  }
};

export const exportRevenueExcel = async (year = new Date().getFullYear()) => {
  try {
    const token = Cookies.get("token");
    const res = await axios.get(
      "http://localhost:8080/api/admin/revenue/export-excel",
      {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        params: { year },
        responseType: "blob", // Quan trọng: phải set responseType là 'blob' để nhận file binary
      }
    );

    // Tạo URL từ blob và download file
    const url = window.URL.createObjectURL(new Blob([res.data]));
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `doanh_thu_phim_${year}.xlsx`);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);

    return { success: true, message: "Xuất file Excel thành công" };
  } catch (e) {
    console.error("Export Excel error:", e);
    return {
      success: false,
      message: e.response?.data?.message || "Xuất file Excel thất bại",
    };
  }
};

// User Management APIs
export const getAllUsers = async () => {
  try {
    const token = Cookies.get("token");
    const res = await axios.get("http://localhost:8080/api/admin/users", {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    return { success: true, data: res.data.data };
  } catch (e) {
    return {
      success: false,
      message:
        e.response?.data?.message || "Không lấy được danh sách người dùng",
    };
  }
};

export const updateUserStatus = async (userId, status) => {
  try {
    const token = Cookies.get("token");
    const res = await axios.put(
      `http://localhost:8080/api/admin/users/${userId}/status`,
      null,
      {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        params: { status },
      }
    );
    return {
      success: true,
      data: res.data.data,
      message: res.data.message || "Cập nhật trạng thái thành công",
    };
  } catch (e) {
    return {
      success: false,
      message: e.response?.data?.message || "Cập nhật trạng thái thất bại",
    };
  }
};

export const deleteUser = async (userId) => {
  try {
    const token = Cookies.get("token");
    const res = await axios.delete(
      `http://localhost:8080/api/admin/users/${userId}`,
      {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      }
    );
    return {
      success: true,
      data: res.data.data,
      message: res.data.message || "Xóa người dùng thành công",
    };
  } catch (e) {
    return {
      success: false,
      message: e.response?.data?.message || "Xóa người dùng thất bại",
    };
  }
};
