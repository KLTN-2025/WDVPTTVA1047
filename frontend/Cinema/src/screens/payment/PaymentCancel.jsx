import React, { useEffect } from "react";
import { useNavigate, useSearchParams, Link } from "react-router-dom";
import { motion } from "framer-motion";

const PaymentCancel = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const bookingId = searchParams.get("bookingId");

  useEffect(() => {
    // Clear booking info from sessionStorage
    sessionStorage.removeItem("bookingInfo");
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-900 via-orange-900 to-yellow-900 flex items-center justify-center py-12 px-4">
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
          className="w-20 h-20 bg-red-500 rounded-full flex items-center justify-center mx-auto mb-6"
        >
          <i className="fas fa-times text-white text-4xl"></i>
        </motion.div>

        <h1 className="text-3xl font-bold text-white mb-4">
          Thanh toán đã bị hủy
        </h1>
        <p className="text-white/80 mb-6">
          Bạn đã hủy quá trình thanh toán. Vui lòng thử lại nếu bạn muốn hoàn tất đặt vé.
        </p>

        {bookingId && (
          <div className="bg-white/5 rounded-xl p-4 mb-6 border border-white/10">
            <p className="text-white/90">
              <span className="font-semibold">Mã đặt vé:</span> #{bookingId}
            </p>
            <p className="text-white/70 text-sm mt-2">
              Vé của bạn sẽ được giữ trong 15 phút. Vui lòng thanh toán sớm để hoàn tất đặt vé.
            </p>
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

export default PaymentCancel;
