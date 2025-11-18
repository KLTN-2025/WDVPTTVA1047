import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { getUserBookings } from '../../services/bookingService';
import { getPaymentLink } from '../../services/paymentService';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';

const BookingHistory = () => {
  const navigate = useNavigate();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadBookings();
  }, []);

  const loadBookings = async () => {
    try {
      setLoading(true);
      const result = await getUserBookings();
      if (result.success && result.data) {
        setBookings(result.data || []);
      } else {
        toast.error(result.message || 'Không thể tải lịch sử đặt vé');
      }
    } catch (error) {
      console.error('Error loading bookings:', error);
      toast.error('Có lỗi xảy ra khi tải lịch sử đặt vé');
    } finally {
      setLoading(false);
    }
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND'
    }).format(price);
  };

  const formatDateTime = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleString('vi-VN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      PENDING_PAYMENT: { text: 'Chờ thanh toán', color: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300' },
      CONFIRMED: { text: 'Đã xác nhận', color: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300' },
      CANCELLED: { text: 'Đã hủy', color: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300' },
      REFUNDED: { text: 'Đã hoàn tiền', color: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300' },
    };

    const config = statusConfig[status] || { text: status, color: 'bg-gray-100 text-gray-800' };

    return (
      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${config.color}`}>
        {config.text}
      </span>
    );
  };

  const handleBookingClick = async (booking) => {
    // Chỉ xử lý click cho vé có trạng thái "Chờ thanh toán"
    if (booking.status !== 'PENDING_PAYMENT') {
      return;
    }

    try {
      // Hiển thị loading
      toast.loading('Đang tải thông tin thanh toán...', { id: 'payment-loading' });

      // Lấy payment link từ bookingId
      const paymentLinkResult = await getPaymentLink(booking.bookingId);

      if (paymentLinkResult.success && paymentLinkResult.data?.checkoutUrl) {
        // Tạo bookingInfo để navigate đến payment confirm
        const bookingInfo = {
          bookingId: booking.bookingId,
          checkoutUrl: paymentLinkResult.data.checkoutUrl,
          totalAmount: booking.totalAmount,
          movieName: booking.movieName,
          roomName: booking.roomName,
          showtimeStartTime: booking.showtimeStartTime,
        };

        // Lưu vào sessionStorage
        sessionStorage.setItem('bookingInfo', JSON.stringify(bookingInfo));

        // Navigate đến trang thanh toán
        navigate('/payment/confirm', {
          state: bookingInfo
        });

        toast.dismiss('payment-loading');
      } else {
        toast.dismiss('payment-loading');
        toast.error(paymentLinkResult.message || 'Không thể lấy link thanh toán. Vui lòng thử lại sau.');
      }
    } catch (error) {
      console.error('Error getting payment link:', error);
      toast.dismiss('payment-loading');
      toast.error('Có lỗi xảy ra khi lấy link thanh toán');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="spinner mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Đang tải lịch sử đặt vé...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="mb-6">
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Vé của tôi</h1>
            <p className="text-gray-600 dark:text-gray-400 mt-1">Lịch sử đặt vé của bạn</p>
          </div>

          {bookings.length === 0 ? (
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-12 text-center">
              <i className="fas fa-ticket-alt text-6xl text-gray-400 mb-4"></i>
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                Chưa có vé nào
              </h3>
              <p className="text-gray-600 dark:text-gray-400 mb-6">
                Bạn chưa đặt vé nào. Hãy xem phim và đặt vé ngay!
              </p>
              <Link
                to="/"
                className="inline-block bg-cinema-accent text-white px-6 py-3 rounded-lg hover:bg-orange-600 transition-colors"
              >
                Xem phim
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {bookings.map((booking) => (
                <motion.div
                  key={booking.bookingId}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden ${
                    booking.status === 'PENDING_PAYMENT' 
                      ? 'cursor-pointer hover:shadow-xl transition-all duration-200 hover:scale-[1.01]' 
                      : ''
                  }`}
                  onClick={() => handleBookingClick(booking)}
                >
                  <div className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <div className="flex items-center space-x-3 mb-2">
                          {getStatusBadge(booking.status)}
                        </div>
                        {booking.movieName && (
                          <p className="text-gray-700 dark:text-gray-300 font-medium">
                            {booking.movieName}
                          </p>
                        )}
                      </div>
                      <div className="text-right">
                        <p className="text-xl font-bold text-cinema-accent">
                          {formatPrice(booking.totalAmount)}
                        </p>
                      </div>
                    </div>

                    {booking.bookingItems && booking.bookingItems.length > 0 && (
                      <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                        <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Ghế đã chọn:
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {booking.bookingItems.map((item, index) => (
                            <span
                              key={index}
                              className="px-3 py-1 bg-gray-100 dark:bg-gray-700 rounded-lg text-sm text-gray-700 dark:text-gray-300"
                            >
                              {item.seatType} - {formatPrice(item.price)}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                      {booking.showtimeStartTime && (
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          <i className="fas fa-calendar-alt mr-2"></i>
                          Suất chiếu: {new Date(booking.showtimeStartTime).toLocaleDateString('vi-VN', {
                            day: '2-digit',
                            month: '2-digit',
                            year: 'numeric'
                          })} - {new Date(booking.showtimeStartTime).toLocaleTimeString('vi-VN', {
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </p>
                      )}
                      {booking.roomName && (
                        <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                          <i className="fas fa-door-open mr-2"></i>
                          Phòng: {booking.roomName}
                        </p>
                      )}
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
};

export default BookingHistory;

