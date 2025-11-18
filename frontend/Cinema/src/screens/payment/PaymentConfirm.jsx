import React, { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { formatPrice } from "../../utils/formatUtils";
import { formatShowtimeDateTime } from "../../utils/dateUtils";
import { previewVoucher, getAvailableVouchers } from "../../services/voucherService";
import axios from "axios";
import { BASE_URL } from "../../API/API";
import { getToken } from "../../services/authService";

const PaymentConfirm = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [bookingInfo, setBookingInfo] = useState(null);
  const [loading, setLoading] = useState(false);
  const [voucherCode, setVoucherCode] = useState("");
  const [discountInfo, setDiscountInfo] = useState(null);
  const [availableVouchers, setAvailableVouchers] = useState([]);
  const [showVoucherList, setShowVoucherList] = useState(false);

  useEffect(() => {
    // Lấy booking info từ location state hoặc sessionStorage
    const stateData = location.state;
    const storedData = sessionStorage.getItem("bookingInfo");

    if (stateData) {
      setBookingInfo(stateData);
      sessionStorage.setItem("bookingInfo", JSON.stringify(stateData));
    } else if (storedData) {
      setBookingInfo(JSON.parse(storedData));
    } else {
      // Không có thông tin booking, redirect về trang chủ
      navigate("/");
    }
  }, [location, navigate]);

  useEffect(() => {
    if (bookingInfo?.totalAmount != null) {
      getAvailableVouchers(bookingInfo.totalAmount).then((res) => {
        if (res.success) setAvailableVouchers(res.data || []);
      });
    }
  }, [bookingInfo?.totalAmount]);

  const handlePayment = () => {
    if (!bookingInfo) return;
    setLoading(true);
    // Nếu đã áp dụng voucher (preview), tạo lại checkout link với số tiền đã giảm
    if (discountInfo && voucherCode) {
      const amountVnd = Math.round(
        (bookingInfo.totalAmountAfterDiscount ?? bookingInfo.totalAmount) || 0
      );
      const params = new URLSearchParams();
      params.append("bookingId", bookingInfo.bookingId);
      params.append("returnUrl", `${window.location.origin}/payment/success?bookingId=${bookingInfo.bookingId}`);
      params.append("cancelUrl", `${window.location.origin}/payment/cancel?bookingId=${bookingInfo.bookingId}`);
      params.append("amount", amountVnd);
      params.append("voucherCode", voucherCode);
      params.append("discountPercent", discountInfo.discountPercent || 0);
      const token = getToken && getToken();
      axios
        .post(`${BASE_URL}/payments/links/with-voucher?${params.toString()}`, null, {
          headers: token
            ? { Authorization: `Bearer ${token}`, "Content-Type": "application/json" }
            : { "Content-Type": "application/json" },
        })
        .then((r) => {
          const url = r.data?.checkoutUrl;
          if (url) window.location.href = url;
          else {
            setLoading(false);
            alert("Không tạo được link thanh toán. Vui lòng thử lại.");
          }
        })
        .catch((err) => {
          console.error("Create payment link with voucher error:", err?.response || err);
          setLoading(false);
          alert(
            err?.response?.data?.message ||
              "Không tạo được link thanh toán. Vui lòng đăng nhập lại và thử lại."
          );
        });
    } else if (bookingInfo?.checkoutUrl) {
      window.location.href = bookingInfo.checkoutUrl;
    } else {
      setLoading(false);
    }
  };

  const handleApplyVoucher = async () => {
    if (!voucherCode || !bookingInfo) return;
    // Optimistic update: tính ngay số tiền giảm dựa trên danh sách voucher
    const chosen = availableVouchers.find((v) => v.code === voucherCode);
    if (chosen && typeof chosen.discountPercent === "number") {
      const discount = Math.round(
        ((bookingInfo.totalAmount || 0) * chosen.discountPercent) / 100
      );
      const newTotal = Math.max(0, (bookingInfo.totalAmount || 0) - discount);
      setDiscountInfo({ discount, discountPercent: chosen.discountPercent });
      const updated = { ...bookingInfo, totalAmountAfterDiscount: newTotal };
      setBookingInfo(updated);
      sessionStorage.setItem("bookingInfo", JSON.stringify(updated));
    }

    const res = await previewVoucher({
      code: voucherCode.trim(),
      amount: bookingInfo.totalAmount,
    });
    if (!res.success) {
      // Revert optimistic update if backend từ chối
      setDiscountInfo(null);
      const reverted = { ...bookingInfo };
      delete reverted.totalAmountAfterDiscount;
      setBookingInfo(reverted);
      sessionStorage.setItem("bookingInfo", JSON.stringify(reverted));
      alert(res.message || "Áp dụng voucher thất bại");
    }
  };

  const handleCancel = () => {
    navigate("/");
  };

  if (!bookingInfo) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 flex items-center justify-center">
        <div className="text-white text-xl">Đang tải thông tin...</div>
      </div>
    );
  }

  // Sử dụng utility function để parse và format date đúng timezone
  const formatDateTime = (dateTimeString) => {
    return formatShowtimeDateTime(dateTimeString);
  };

  const dateTime = formatDateTime(bookingInfo.showtimeStartTime);

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 py-12 px-4">
      <div className="max-w-2xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="bg-white/10 backdrop-blur-lg rounded-2xl shadow-2xl p-8 border border-white/20"
        >
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-white mb-2">
              Xác nhận thanh toán
            </h1>
            <p className="text-white/80">
              Vui lòng kiểm tra thông tin đặt vé trước khi thanh toán
            </p>
          </div>

          <div className="space-y-6 mb-8">
            <div className="bg-white/5 rounded-xl p-6 border border-white/10">
              <h2 className="text-xl font-semibold text-white mb-4">
                Thông tin đặt vé
              </h2>
              <div className="space-y-3 text-white/90">
                <div className="flex justify-between">
                  <span className="font-medium">Phim:</span>
                  <span className="text-cinema-gold">{bookingInfo.movieName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-medium">Phòng:</span>
                  <span>{bookingInfo.roomName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-medium">Ngày chiếu:</span>
                  <span>{dateTime.date}</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-medium">Giờ chiếu:</span>
                  <span>{dateTime.time}</span>
                </div>
                <div className="flex justify-between pt-3 border-t border-white/10">
                  <span className="font-bold text-lg">Tổng tiền:</span>
                  <div className="text-right">
                    {discountInfo ? (
                      <>
                        <div className="line-through text-white/60 text-lg">
                          {formatPrice(bookingInfo.totalAmount)}
                        </div>
                        <div className="text-green-300 text-sm">
                          Giảm {discountInfo.discountPercent}% (-
                          {formatPrice(discountInfo.discount)})
                        </div>
                        <div className="text-cinema-gold font-bold text-2xl">
                          {formatPrice(bookingInfo.totalAmountAfterDiscount)}
                        </div>
                      </>
                    ) : (
                      <span className="text-cinema-gold font-bold text-2xl">
                        {formatPrice(bookingInfo.totalAmount)}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Voucher input */}
            <div className="bg-white/5 rounded-xl p-6 border border-white/10">
              <h3 className="text-white font-semibold mb-3">Mã giảm giá</h3>
              {availableVouchers.length > 0 ? (
                <div className="space-y-3">
                  <button
                    onClick={() => setShowVoucherList((v) => !v)}
                    className="px-4 py-3 rounded-xl bg-white/10 text-white w-full text-left border border-white/10 hover:bg-white/15"
                  >
                    {voucherCode ? `Đang chọn: ${voucherCode}` : "Chọn mã giảm giá khả dụng"}
                  </button>
                  {showVoucherList && (
                    <div className="bg-white/5 rounded-xl border border-white/10 max-h-60 overflow-auto">
                      {availableVouchers.map((v) => (
                        <div
                          key={v.voucherId}
                          onClick={() => {
                            setVoucherCode(v.code);
                            setShowVoucherList(false);
                          }}
                          className={`px-4 py-3 cursor-pointer hover:bg-white/10 flex justify-between items-center ${
                            voucherCode === v.code ? "bg-white/10" : ""
                          }`}
                        >
                          <span className="text-white">{v.code}</span>
                          <span className="text-green-300 text-sm">-{v.discountPercent}%</span>
                        </div>
                      ))}
                    </div>
                  )}
                  <button
                    onClick={handleApplyVoucher}
                    className="px-5 py-3 rounded-xl bg-cinema-accent hover:bg-orange-600 text-white font-semibold w-full"
                  >
                    Áp dụng
                  </button>
                </div>
              ) : (
                <div className="text-white/70">Hiện chưa có mã phù hợp</div>
              )}
            </div>

            <div className="bg-yellow-500/20 border border-yellow-500/30 rounded-xl p-4">
              <p className="text-yellow-200 text-sm flex items-center">
                <i className="fas fa-info-circle mr-2"></i>
                Bạn sẽ được chuyển đến trang thanh toán PayOS để hoàn tất giao dịch
              </p>
            </div>
          </div>

          <div className="flex space-x-4">
            <motion.button
              onClick={handleCancel}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="flex-1 bg-gray-600 hover:bg-gray-700 text-white px-6 py-3 rounded-xl font-semibold transition-colors shadow-lg"
            >
              Hủy
            </motion.button>
            <motion.button
              onClick={handlePayment}
              disabled={loading || !bookingInfo.checkoutUrl}
              whileHover={!loading ? { scale: 1.05 } : {}}
              whileTap={!loading ? { scale: 0.95 } : {}}
              className={`flex-1 px-6 py-3 rounded-xl font-semibold transition-all shadow-lg flex items-center justify-center ${
                loading || !bookingInfo.checkoutUrl
                  ? "bg-gray-500 text-gray-300 cursor-not-allowed"
                  : "bg-gradient-to-r from-cinema-accent to-orange-600 hover:from-orange-600 hover:to-cinema-accent text-white"
              }`}
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                  Đang chuyển hướng...
                </>
              ) : (
                <>
                  <i className="fas fa-credit-card mr-2"></i>
                  Thanh toán ngay
                </>
              )}
            </motion.button>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default PaymentConfirm;
