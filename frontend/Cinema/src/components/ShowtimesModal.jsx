import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { getMovieShowtimes } from '../services/bookingService';
import SeatSelection from './SeatSelection';
import { formatShowtimeDateTime } from '../utils/dateUtils';

const ShowtimesModal = ({ isOpen, onClose, movieId, movieName }) => {
  const [showtimes, setShowtimes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [showSeatSelection, setShowSeatSelection] = useState(false);
  const [selectedShowtime, setSelectedShowtime] = useState(null);

  useEffect(() => {
    if (isOpen && movieId) {
      loadShowtimes();
    }
  }, [isOpen, movieId]);

  const loadShowtimes = async () => {
    try {
      setLoading(true);
      setError(null);
      const result = await getMovieShowtimes(movieId);
      
      if (result.success) {
        setShowtimes(result.data || []);
      } else {
        setError(result.message);
      }
    } catch (err) {
      setError('Có lỗi xảy ra khi tải danh sách suất chiếu');
      console.error('Error loading showtimes:', err);
    } finally {
      setLoading(false);
    }
  };

  // Sử dụng utility function để parse và format date đúng timezone
  const formatDateTime = (dateTimeString) => {
    return formatShowtimeDateTime(dateTimeString);
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND'
    }).format(price);
  };

  const getAvailabilityColor = (availableSeats, totalSeats) => {
    const percentage = (availableSeats / totalSeats) * 100;
    if (percentage >= 50) return 'text-green-600';
    if (percentage >= 25) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getAvailabilityText = (availableSeats, totalSeats) => {
    const percentage = (availableSeats / totalSeats) * 100;
    if (percentage >= 50) return 'Còn nhiều ghế';
    if (percentage >= 25) return 'Sắp hết ghế';
    return 'Còn ít ghế';
  };

  const handleSelectShowtime = (showtime) => {
    setSelectedShowtime(showtime);
    setShowSeatSelection(true);
  };

  const handleSeatSelectionClose = () => {
    setShowSeatSelection(false);
    setSelectedShowtime(null);
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-hidden"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="bg-cinema-accent text-white p-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold">Chọn suất chiếu</h2>
                <p className="text-orange-100 mt-1">{movieName}</p>
              </div>
              <button
                onClick={onClose}
                className="text-white hover:text-gray-200 transition-colors"
              >
                <i className="fas fa-times text-2xl"></i>
              </button>
            </div>
          </div>

          {/* Content */}
          <div className="p-6 overflow-y-auto max-h-[calc(90vh-120px)]">
            {loading ? (
              <div className="flex justify-center items-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cinema-accent"></div>
                <span className="ml-4 text-gray-600">Đang tải danh sách suất chiếu...</span>
              </div>
            ) : error ? (
              <div className="text-center py-12">
                <div className="text-red-600 mb-4">
                  <i className="fas fa-exclamation-triangle text-4xl"></i>
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Không thể tải danh sách suất chiếu</h3>
                <p className="text-gray-600 mb-4">{error}</p>
                <button 
                  onClick={loadShowtimes}
                  className="bg-cinema-accent hover:bg-orange-600 text-white px-6 py-2 rounded-lg font-semibold transition-colors"
                >
                  Thử lại
                </button>
              </div>
            ) : showtimes.length === 0 ? (
              <div className="text-center py-12">
                <div className="text-gray-400 mb-4">
                  <i className="fas fa-calendar-times text-4xl"></i>
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Chưa có suất chiếu</h3>
                <p className="text-gray-600">Hiện tại chưa có suất chiếu nào cho phim này</p>
              </div>
            ) : (
              <div className="space-y-4">
                {showtimes.map((showtime) => {
                  const { date, time } = formatDateTime(showtime.startTime);
                  const { date: endDate, time: endTime } = formatDateTime(showtime.endTime);
                  
                  return (
                    <motion.div
                      key={showtime.showtimeId}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="bg-gradient-to-r from-white to-gray-50 rounded-xl border border-gray-200 shadow-md hover:shadow-lg transition-all duration-300 cursor-pointer overflow-hidden group"
                      onClick={() => handleSelectShowtime(showtime)}
                    >
                      <div className="p-5">
                        <div className="flex items-start justify-between gap-4">
                          {/* Left side - Date and Time Info */}
                          <div className="flex-1">
                            {/* Date Section */}
                            <div className="mb-4">
                              <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Ngày</p>
                              <p className="text-lg font-bold text-gray-900">{date}</p>
                            </div>
                            
                            {/* Time and Room Section */}
                            <div className="grid grid-cols-3 gap-4 mb-4">
                              <div className="bg-orange-50 rounded-lg p-3 border border-orange-200">
                                <p className="text-xs text-gray-600 mb-1">Bắt đầu</p>
                                <p className="text-xl font-bold text-cinema-accent">{time}</p>
                              </div>
                              <div className="bg-gray-50 rounded-lg p-3 border border-gray-200">
                                <p className="text-xs text-gray-600 mb-1">Kết thúc</p>
                                <p className="text-xl font-bold text-gray-900">{endTime}</p>
                              </div>
                              <div className="bg-blue-50 rounded-lg p-3 border border-blue-200">
                                <p className="text-xs text-gray-600 mb-1">Phòng</p>
                                <p className="text-xl font-bold text-blue-700">{showtime.roomName}</p>
                              </div>
                            </div>
                            
                            {/* Price and Availability Section */}
                            <div className="flex items-center gap-4 flex-wrap">
                              <div className="flex items-center bg-green-50 px-3 py-2 rounded-lg border border-green-200">
                                <i className="fas fa-money-bill-wave text-green-600 mr-2"></i>
                                <span className="font-bold text-green-700 text-sm">
                                  {formatPrice(showtime.basePrice)}
                                </span>
                              </div>
                              <div className={`flex items-center px-3 py-2 rounded-lg border ${
                                getAvailabilityColor(showtime.availableSeats, showtime.totalSeats) === 'text-green-600' 
                                  ? 'bg-green-50 border-green-200' 
                                  : getAvailabilityColor(showtime.availableSeats, showtime.totalSeats) === 'text-yellow-600'
                                  ? 'bg-yellow-50 border-yellow-200'
                                  : 'bg-red-50 border-red-200'
                              }`}>
                                <i className={`fas fa-users mr-2 ${
                                  getAvailabilityColor(showtime.availableSeats, showtime.totalSeats) === 'text-green-600'
                                    ? 'text-green-600'
                                    : getAvailabilityColor(showtime.availableSeats, showtime.totalSeats) === 'text-yellow-600'
                                    ? 'text-yellow-600'
                                    : 'text-red-600'
                                }`}></i>
                                <span className={`font-semibold text-sm ${
                                  getAvailabilityColor(showtime.availableSeats, showtime.totalSeats)
                                }`}>
                                  {showtime.availableSeats}/{showtime.totalSeats} ghế
                                </span>
                              </div>
                              <div className="flex items-center bg-blue-50 px-3 py-2 rounded-lg border border-blue-200">
                                <i className="fas fa-info-circle text-blue-600 mr-2"></i>
                                <span className={`font-semibold text-sm ${
                                  getAvailabilityColor(showtime.availableSeats, showtime.totalSeats)
                                }`}>
                                  {getAvailabilityText(showtime.availableSeats, showtime.totalSeats)}
                                </span>
                              </div>
                            </div>
                          </div>
                          
                          {/* Right side - Select Button */}
                          <div className="flex-shrink-0">
                            <button className="bg-gradient-to-r from-cinema-accent to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white px-6 py-3 rounded-xl font-bold transition-all duration-300 flex items-center shadow-md hover:shadow-xl transform hover:scale-105 group-hover:scale-105">
                              <i className="fas fa-ticket-alt mr-2"></i>
                              Chọn
                            </button>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="bg-gray-50 px-6 py-4 border-t">
            <div className="flex justify-between items-center">
              <p className="text-sm text-gray-600">
                Tổng cộng {showtimes.length} suất chiếu
              </p>
              <button
                onClick={onClose}
                className="bg-gray-500 hover:bg-gray-600 text-white px-6 py-2 rounded-lg font-semibold transition-colors"
              >
                Đóng
              </button>
            </div>
          </div>
        </motion.div>
      </motion.div>

      {/* Seat Selection Modal */}
      <SeatSelection
        isOpen={showSeatSelection}
        onClose={handleSeatSelectionClose}
        showtimeId={selectedShowtime?.showtimeId}
        showtimeInfo={selectedShowtime}
      />
    </AnimatePresence>
  );
};

export default ShowtimesModal;
