import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { getSeatMatrix, createBooking } from "../services/bookingService";
import { isAuthenticated } from "../services/authService";
import { formatShowtimeDateTime } from "../utils/dateUtils";

const SeatSelection = ({ isOpen, onClose, showtimeId, showtimeInfo }) => {
  const navigate = useNavigate();
  const [seatMatrix, setSeatMatrix] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [totalPrice, setTotalPrice] = useState(0);
  const [bookingLoading, setBookingLoading] = useState(false);

  useEffect(() => {
    if (isOpen && showtimeId) {
      loadSeatMatrix();
      setSelectedSeats([]);
      setTotalPrice(0);
    }
  }, [isOpen, showtimeId]);

  const loadSeatMatrix = async () => {
    try {
      setLoading(true);
      setError(null);
      const result = await getSeatMatrix(showtimeId);

      if (result.success) {
        setSeatMatrix(result.data);
      } else {
        setError(result.message);
      }
    } catch (err) {
      setError("Có lỗi xảy ra khi tải ma trận ghế");
      console.error("Error loading seat matrix:", err);
    } finally {
      setLoading(false);
    }
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
    }).format(price);
  };

  const getSeatStatusClass = (seat) => {
    if (!seat.selectable) {
      switch (seat.status) {
        case "BOOKED":
          return "bg-red-500 text-white cursor-not-allowed";
        case "HELD":
          return "bg-yellow-500 text-white cursor-not-allowed";
        case "BLOCKED":
          return "bg-gray-400 text-white cursor-not-allowed";
        default:
          return "bg-gray-400 text-white cursor-not-allowed";
      }
    }

    const isSelected = selectedSeats.some(
      (selected) => selected.seatId === seat.seatId
    );
    if (isSelected) {
      return "bg-cinema-accent text-white cursor-pointer hover:bg-orange-600";
    }

    return "bg-green-500 text-white cursor-pointer hover:bg-green-600";
  };

  const getSeatTypeColor = (seatTypeName) => {
    switch (seatTypeName) {
      case "Ghế VIP":
        return "border-purple-500 bg-purple-50";
      case "Ghế thường":
      default:
        return "border-blue-500 bg-blue-50";
    }
  };

  const handleSeatClick = (seat) => {
    if (!seat.selectable) return;

    const isSelected = selectedSeats.some(
      (selected) => selected.seatId === seat.seatId
    );

    if (isSelected) {
      // Remove seat from selection
      const newSelectedSeats = selectedSeats.filter(
        (selected) => selected.seatId !== seat.seatId
      );
      setSelectedSeats(newSelectedSeats);

      // Calculate new total price
      const newTotalPrice = newSelectedSeats.reduce(
        (total, selected) => total + selected.price,
        0
      );
      setTotalPrice(newTotalPrice);
    } else {
      // Add seat to selection
      const newSelectedSeats = [...selectedSeats, seat];
      setSelectedSeats(newSelectedSeats);

      // Calculate new total price
      const newTotalPrice = newSelectedSeats.reduce(
        (total, selected) => total + selected.price,
        0
      );
      setTotalPrice(newTotalPrice);
    }
  };

  const handleConfirmBooking = async () => {
    // Check if user is authenticated
    if (!isAuthenticated()) {
      alert("Vui lòng đăng nhập để đặt vé");
      navigate("/auth");
      return;
    }

    if (selectedSeats.length === 0) {
      alert("Vui lòng chọn ít nhất một ghế");
      return;
    }

    try {
      setBookingLoading(true);

      const bookingData = {
        showTimeId: showtimeId,
        seatIDs: selectedSeats.map((seat) => seat.seatId),
      };

      console.log("Creating booking with data:", bookingData);

      const result = await createBooking(bookingData);

      console.log("Booking result:", result);
      console.log("Booking data:", result.data);

      if (result.success) {
        // Lưu booking data để sử dụng ở trang thanh toán
        const bookingInfo = result.data;

        console.log("Booking info checkoutUrl:", bookingInfo?.checkoutUrl);

        // Nếu có checkoutUrl, chuyển sang trang thanh toán
        if (bookingInfo && bookingInfo.checkoutUrl) {
          // Lưu thông tin booking vào sessionStorage
          sessionStorage.setItem("bookingInfo", JSON.stringify(bookingInfo));
          // Đóng modal và chuyển sang trang thanh toán
          onClose();
          navigate("/payment/confirm", {
            state: {
              bookingId: bookingInfo.bookingId,
              checkoutUrl: bookingInfo.checkoutUrl,
              totalAmount: bookingInfo.totalAmount,
              movieName: bookingInfo.movieName,
              roomName: bookingInfo.roomName,
              showtimeStartTime: bookingInfo.showtimeStartTime,
            },
          });
        } else {
          alert(
            "Đặt vé thành công! Nhưng không thể tạo link thanh toán. Vui lòng liên hệ admin."
          );
          // Reset selection and reload seat matrix
          setSelectedSeats([]);
          setTotalPrice(0);
          await loadSeatMatrix();
        }
      } else {
        alert(result.message || "Có lỗi xảy ra khi đặt vé");
      }
    } catch (error) {
      console.error("Booking error:", error);
      alert("Có lỗi xảy ra khi đặt vé");
    } finally {
      setBookingLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.9, opacity: 0 }}
          transition={{ type: "spring", damping: 25, stiffness: 300 }}
          className="bg-gradient-to-br from-gray-900 via-cinema-primary to-gray-900 rounded-2xl shadow-2xl max-w-6xl w-full max-h-[95vh] overflow-hidden border border-white/20"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="bg-gradient-to-r from-cinema-accent to-orange-600 text-white p-6 relative overflow-hidden">
            <div className="absolute inset-0 bg-black/20"></div>
            <div className="relative z-10 flex items-center justify-between">
              <div>
                <h2 className="text-3xl font-bold mb-2">Chọn ghế</h2>
                <p className="text-orange-100 text-lg">
                  <i className="fas fa-building mr-2"></i>
                  {showtimeInfo?.roomName} •
                  <i className="fas fa-calendar-alt mx-2"></i>
                  {showtimeInfo?.startTime && (() => {
                    const { date, time } = formatShowtimeDateTime(showtimeInfo.startTime);
                    return (
                      <>
                        {date} •<i className="fas fa-clock mx-2"></i>
                        {time}
                      </>
                    );
                  })()}
                </p>
              </div>
              <motion.button
                onClick={onClose}
                whileHover={{ scale: 1.1, rotate: 90 }}
                whileTap={{ scale: 0.9 }}
                className="text-white hover:text-gray-200 transition-colors bg-white/10 hover:bg-white/20 rounded-full p-2"
              >
                <i className="fas fa-times text-2xl"></i>
              </motion.button>
            </div>
          </div>

          {/* Content */}
          <div className="p-6 overflow-y-auto max-h-[calc(95vh-250px)] bg-gradient-to-b from-gray-900/50 to-gray-900">
            {loading ? (
              <div className="flex justify-center items-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cinema-accent"></div>
                <span className="ml-4 text-gray-600">
                  Đang tải ma trận ghế...
                </span>
              </div>
            ) : error ? (
              <div className="text-center py-12">
                <div className="text-red-600 mb-4">
                  <i className="fas fa-exclamation-triangle text-4xl"></i>
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  Không thể tải ma trận ghế
                </h3>
                <p className="text-gray-600 mb-4">{error}</p>
                <button
                  onClick={loadSeatMatrix}
                  className="bg-cinema-accent hover:bg-orange-600 text-white px-6 py-2 rounded-lg font-semibold transition-colors"
                >
                  Thử lại
                </button>
              </div>
            ) : seatMatrix ? (
              <div className="space-y-6">
                {/* Screen */}
                <div className="text-center mb-8">
                  <div className="bg-gradient-to-b from-gray-700 to-gray-900 text-white py-6 px-12 rounded-xl mx-auto max-w-lg shadow-2xl border-2 border-gray-600 relative overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
                    <div className="relative z-10">
                      <i className="fas fa-film text-3xl mb-3 text-cinema-accent"></i>
                      <p className="font-bold text-xl">Màn hình</p>
                    </div>
                  </div>
                </div>

                {/* Seat Matrix - nhóm theo loại ghế */}
                <div className="flex flex-col items-center space-y-6 bg-glass-dark rounded-2xl p-6 border border-white/10">
                  {(() => {
                    const vipRows = [];
                    const standardRows = [];
                    seatMatrix.seatRows.forEach((row) => {
                      const firstType = row.seats && row.seats[0] ? row.seats[0].seatTypeName : "Ghế thường";
                      if (firstType === "Ghế VIP") vipRows.push(row);
                      else standardRows.push(row);
                    });

                    const renderRows = (rows) => (
                      rows.map((row) => {
                        const groupedSeats = row.seats;
                        return (
                          <div key={row.rowIndex} className="flex items-center space-x-2">
                            {/* Row Label */}
                            <div className="w-8 text-center font-bold text-gray-300">
                              {String.fromCharCode(64 + row.rowIndex)}
                            </div>
                            {/* Seats */}
                            <div className="flex space-x-1">
                              {groupedSeats.map((seat, seatIndex) => (
                                <div key={seat.seatId} className="relative">
                                  <motion.button
                                    onClick={() => handleSeatClick(seat)}
                                    disabled={!seat.selectable}
                                    whileHover={seat.selectable ? { scale: 1.15, y: -2 } : {}}
                                    whileTap={seat.selectable ? { scale: 0.95 } : {}}
                                    className={`
                                      h-10 w-10 rounded-lg text-xs font-bold transition-all duration-200 shadow-lg
                                      ${getSeatStatusClass(seat)}
                                      flex items-center justify-center
                                      ${!seat.selectable ? "cursor-not-allowed opacity-60" : "cursor-pointer"}
                                    `}
                                    title={`${seat.seatTypeName} - ${formatPrice(seat.price)}`}
                                  >
                                    {seatIndex + 1}
                                  </motion.button>
                                </div>
                              ))}
                            </div>
                          </div>
                        );
                      })
                    );

                    return (
                      <>
                        {vipRows.length > 0 && (
                          <div className="w-full">
                            <h4 className="text-center text-sm font-semibold text-purple-300 mb-3">Ghế VIP</h4>
                            <div className="flex flex-col items-center space-y-3">
                              {renderRows(vipRows)}
                            </div>
                          </div>
                        )}

                        {standardRows.length > 0 && (
                          <div className="w-full">
                            <h4 className="text-center text-sm font-semibold text-blue-300 mt-4 mb-3">Ghế thường</h4>
                            <div className="flex flex-col items-center space-y-3">
                              {renderRows(standardRows)}
                            </div>
                          </div>
                        )}
                      </>
                    );
                  })()}
                </div>

                {/* Legend */}
                {(() => {
                  // Kiểm tra xem có ghế HELD trong ma trận không
                  const hasHeldSeats = seatMatrix.seatRows.some(row => 
                    row.seats && row.seats.some(seat => seat.status === "HELD")
                  );
                  
                  const legendItems = [
                    {
                      key: "available",
                      className: "bg-gradient-to-r from-green-500/20 to-green-600/20 p-3 rounded-lg border border-green-500/30",
                      color: "bg-green-500",
                      label: "Có thể chọn"
                    },
                    {
                      key: "selected",
                      className: "bg-gradient-to-r from-cinema-accent/20 to-orange-600/20 p-3 rounded-lg border border-cinema-accent/30",
                      color: "bg-cinema-accent",
                      label: "Đã chọn"
                    },
                    {
                      key: "booked",
                      className: "bg-gradient-to-r from-red-500/20 to-red-600/20 p-3 rounded-lg border border-red-500/30",
                      color: "bg-red-500",
                      label: "Đã đặt"
                    }
                  ];
                  
                  // Chỉ thêm "Đang giữ" nếu có ghế HELD
                  if (hasHeldSeats) {
                    legendItems.push({
                      key: "held",
                      className: "bg-gradient-to-r from-yellow-500/20 to-yellow-600/20 p-3 rounded-lg border border-yellow-500/30",
                      color: "bg-yellow-500",
                      label: "Đang giữ"
                    });
                  }
                  
                  return (
                    <div className={`grid ${hasHeldSeats ? 'grid-cols-2 md:grid-cols-4' : 'grid-cols-2 md:grid-cols-3'} gap-4 mt-8 bg-glass-dark rounded-xl p-6 border border-white/10`}>
                      {legendItems.map((item) => (
                        <motion.div
                          key={item.key}
                          whileHover={{ scale: 1.05 }}
                          className={`flex items-center space-x-3 ${item.className}`}
                        >
                          <div className={`w-8 h-8 ${item.color} rounded-lg shadow-lg`}></div>
                          <span className="text-sm text-white font-semibold">
                            {item.label}
                          </span>
                        </motion.div>
                      ))}
                    </div>
                  );
                })()}

                {/* Seat Types */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div
                    className={`p-3 rounded-lg border-2 ${getSeatTypeColor(
                      "Ghế thường"
                    )}`}
                  >
                    <h4 className="font-semibold text-blue-700">Ghế thường</h4>
                    <p className="text-sm text-blue-600">1 ghế • Giá cơ bản</p>
                  </div>
                  <div
                    className={`p-3 rounded-lg border-2 ${getSeatTypeColor(
                      "Ghế VIP"
                    )}`}
                  >
                    <h4 className="font-semibold text-purple-700">Ghế VIP</h4>
                    <p className="text-sm text-purple-600">
                      1 ghế • Ghế cao cấp
                    </p>
                  </div>
                  {/* Loại ghế đôi đã được loại bỏ khỏi dự án */}
                </div>
              </div>
            ) : null}
          </div>

          {/* Footer */}
          <div className="bg-gradient-to-r from-gray-800 to-gray-900 px-6 py-5 border-t border-white/10">
            <div className="flex justify-between items-center flex-wrap gap-4">
              <div className="flex-1">
                <p className="text-sm text-gray-300 mb-1">
                  Đã chọn:{" "}
                  <span className="font-bold text-white">
                    {selectedSeats.length}
                  </span>{" "}
                  ghế
                </p>
                {selectedSeats.length > 0 && (
                  <motion.p
                    initial={{ scale: 0.9 }}
                    animate={{ scale: 1 }}
                    className="text-2xl font-bold bg-gradient-to-r from-cinema-accent to-orange-400 bg-clip-text text-transparent"
                  >
                    Tổng tiền: {formatPrice(totalPrice)}
                  </motion.p>
                )}
              </div>
              <div className="flex space-x-4">
                <motion.button
                  onClick={onClose}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="bg-gray-600 hover:bg-gray-700 text-white px-8 py-3 rounded-xl font-semibold transition-colors shadow-lg"
                >
                  Quay lại
                </motion.button>
                <motion.button
                  onClick={handleConfirmBooking}
                  disabled={selectedSeats.length === 0 || bookingLoading}
                  whileHover={
                    selectedSeats.length > 0 && !bookingLoading
                      ? { scale: 1.05 }
                      : {}
                  }
                  whileTap={
                    selectedSeats.length > 0 && !bookingLoading
                      ? { scale: 0.95 }
                      : {}
                  }
                  className={`px-8 py-3 rounded-xl font-semibold transition-all flex items-center shadow-lg ${
                    selectedSeats.length > 0 && !bookingLoading
                      ? "bg-gradient-to-r from-cinema-accent to-orange-600 hover:from-orange-600 hover:to-cinema-accent text-white"
                      : "bg-gray-500 text-gray-300 cursor-not-allowed"
                  }`}
                >
                  {bookingLoading ? (
                    <>
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                      Đang đặt vé...
                    </>
                  ) : (
                    <>
                      <i className="fas fa-check-circle mr-2"></i>
                      Xác nhận đặt vé
                    </>
                  )}
                </motion.button>
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default SeatSelection;
