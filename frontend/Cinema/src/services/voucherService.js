import axios from "axios";
import { BASE_URL } from "../API/API";
import { getToken } from "./authService";

export const previewVoucher = async ({ code, amount }) => {
  try {
    const params = new URLSearchParams();
    params.append("code", code);
    if (amount != null) params.append("amount", amount);
    const token = getToken && getToken();
    const res = await axios.post(`${BASE_URL}/vouchers/preview?${params.toString()}`, null, {
      headers: token
        ? { Authorization: `Bearer ${token}`, "Content-Type": "application/json" }
        : { "Content-Type": "application/json" },
    });
    return { success: true, data: res.data.data, message: res.data.message };
  } catch (error) {
    return {
      success: false,
      data: null,
      message: error.response?.data?.message || "Không áp dụng được voucher",
    };
  }
};

export const getAvailableVouchers = async (amount) => {
  try {
    const params = new URLSearchParams();
    if (amount != null) params.append("amount", amount);
    const token = getToken && getToken();
    const res = await axios.get(`${BASE_URL}/vouchers/available?${params.toString()}`, {
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    });
    return { success: true, data: res.data.data, message: res.data.message };
  } catch (error) {
    return {
      success: false,
      data: [],
      message: error.response?.data?.message || "Không lấy được danh sách voucher",
    };
  }
};

export const applyVoucher = async ({ code, amount, bookingId, userId }) => {
  try {
    const params = new URLSearchParams();
    params.append("code", code);
    if (amount != null) params.append("amount", amount);
    if (bookingId != null) params.append("bookingId", bookingId);
    if (userId != null) params.append("userId", userId);
    const res = await axios.post(`${BASE_URL}/vouchers/apply?${params.toString()}`);
    return { success: true, data: res.data.data, message: res.data.message };
  } catch (error) {
    return {
      success: false,
      data: null,
      message: error.response?.data?.message || "Không áp dụng được voucher",
    };
  }
};

export const adminCreateVoucher = async (payload, token) => {
  try {
    const {
      code,
      description,
      discountPercent,
      quantity,
      minAmount,
      startAt,
      endAt,
      active = true,
    } = payload;
    const params = new URLSearchParams();
    params.append("code", code);
    params.append("discountPercent", discountPercent);
    params.append("quantity", quantity);
    if (description) params.append("description", description);
    if (minAmount != null) params.append("minAmount", minAmount);
    if (startAt) params.append("startAt", startAt);
    if (endAt) params.append("endAt", endAt);
    params.append("active", active);
    const res = await axios.post(`${BASE_URL}/admin/vouchers?${params.toString()}`, null, {
      headers: token
        ? {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          }
        : undefined,
    });
    return { success: true, data: res.data.data, message: res.data.message };
  } catch (error) {
    return {
      success: false,
      data: null,
      message: error.response?.data?.message || "Tạo voucher thất bại",
    };
  }
};

export const adminListVouchers = async (token) => {
  try {
    const res = await axios.get(`${BASE_URL}/admin/vouchers`, {
      headers: token
        ? { Authorization: `Bearer ${token}`, "Content-Type": "application/json" }
        : undefined,
    });
    return { success: true, data: res.data.data || [], message: res.data.message };
  } catch (error) {
    return {
      success: false,
      data: [],
      message: error.response?.data?.message || "Không lấy được danh sách voucher",
    };
  }
};


