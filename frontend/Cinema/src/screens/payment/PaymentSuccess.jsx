import React, { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { confirmPayment } from "../../services/paymentService";
import toast from "react-hot-toast";

const PaymentSuccess = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const bookingId = searchParams.get("bookingId");
  const [isConfirming, setIsConfirming] = useState(false);
  const [isConfirmed, setIsConfirmed] = useState(false);

  useEffect(() => {
    // Clear booking info from sessionStorage
    sessionStorage.removeItem("bookingInfo");

    // Confirm payment when page loads
    if (bookingId) {
      handleConfirmPayment();
    }
  }, [bookingId]);

  const handleConfirmPayment = async () => {
    if (!bookingId || isConfirmed || isConfirming) {
      return;
    }

    try {
      setIsConfirming(true);
      const result = await confirmPayment(parseInt(bookingId));

      if (result.success) {
        setIsConfirmed(true);
        toast.success(
          "Thanh toán đã được xác nhận! Email xác nhận đã được gửi đến hộp thư của bạn."
        );
      } else {
        // Nếu đã confirm rồi hoặc có lỗi khác, không hiển thị lỗi quá nghiêm trọng
        if (result.status !== 409) {
          // 409 = Already confirmed
          toast.error(
            result.message || "Có lỗi xảy ra khi xác nhận thanh toán"
          );
        } else {
          setIsConfirmed(true);
        }
      }
    } catch (error) {
      console.error("Error confirming payment:", error);
      // Không hiển thị toast error nếu đã confirm rồi
      if (error.response?.status !== 409) {
        toast.error("Có lỗi xảy ra khi xác nhận thanh toán");
      }
    } finally {
      setIsConfirming(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-900 via-emerald-900 to-teal-900 flex items-center justify-center py-12 px-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="max-w-md w-full bg-white/10 backdrop-blur-lg rounded-2xl shadow-2xl p-8 border border-white/20 text-center"
      >
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
          className="w-20 h-20 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-6"
        >
          <i className="fas fa-check text-white text-4xl"></i>
        </motion.div>

        <h1 className="text-3xl font-bold text-white mb-4">
          Thanh toán thành công!
        </h1>
        <p className="text-white/80 mb-6">
          {isConfirming
            ? "Đang xác nhận thanh toán..."
            : isConfirmed
            ? "Cảm ơn bạn đã sử dụng dịch vụ của chúng tôi. Vé của bạn đã được xác nhận."
            : "Cảm ơn bạn đã sử dụng dịch vụ của chúng tôi. Vé của bạn đã được xác nhận."}
        </p>

        {isConfirming && (
          <div className="bg-blue-500/20 rounded-xl p-4 mb-6 border border-blue-500/30">
            <div className="flex items-center justify-center">
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
              <p className="text-white/90">
                Đang xác nhận thanh toán và gửi email...
              </p>
            </div>
          </div>
        )}

        {bookingId && (
          <div className="bg-white/5 rounded-xl p-4 mb-6 border border-white/10">
            <p className="text-white/90">
              <span className="font-semibold">Mã đặt vé:</span> #{bookingId}
            </p>
            {isConfirmed && (
              <p className="text-green-300 text-sm mt-2">
                ✓ Email xác nhận đã được gửi đến hộp thư của bạn
              </p>
            )}
          </div>
        )}

        <div className="space-y-3">
          <Link to="/">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="w-full bg-gradient-to-r from-cinema-accent to-orange-600 hover:from-orange-600 hover:to-cinema-accent text-white px-6 py-3 rounded-xl font-semibold transition-all shadow-lg"
            >
              Về trang chủ
            </motion.button>
          </Link>
          <button
            onClick={() => navigate("/bookings")}
            className="w-full bg-white/10 hover:bg-white/20 text-white px-6 py-3 rounded-xl font-semibold transition-all border border-white/20"
          >
            Xem lịch sử đặt vé
          </button>
        </div>
      </motion.div>
    </div>
  );
};

export default PaymentSuccess;
