import React from 'react';
import { formatDateTimeForDisplay } from '../utils/dateUtils';
import { 
  UserIcon, 
  CurrencyDollarIcon, 
  CheckCircleIcon, 
  XCircleIcon,
  ClockIcon
} from '@heroicons/react/24/outline';

const ShowtimeSeatInfo = ({ showtime }) => {
  if (!showtime) return null;

  const formatPrice = (price) => {
    if (!price) return 'N/A';
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND'
    }).format(price);
  };

  // Sử dụng utility function để parse và format date đúng timezone
  const formatDateTime = (dateTimeString) => {
    return formatDateTimeForDisplay(dateTimeString);
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6 space-y-4">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Thông tin suất chiếu</h3>
      
      {/* Movie info */}
      <div className="flex items-start space-x-3">
        <div className="flex-shrink-0">
          <UserIcon className="h-6 w-6 text-gray-400" />
        </div>
        <div>
          <h4 className="text-sm font-medium text-gray-900">Phim</h4>
          <p className="text-sm text-gray-600">{showtime.movie?.movieName || 'N/A'}</p>
          {showtime.movie?.durationMin && (
            <p className="text-xs text-gray-500">{showtime.movie.durationMin} phút</p>
          )}
        </div>
      </div>

      {/* Room info */}
      <div className="flex items-start space-x-3">
        <div className="flex-shrink-0">
          <UserIcon className="h-6 w-6 text-gray-400" />
        </div>
        <div>
          <h4 className="text-sm font-medium text-gray-900">Phòng chiếu</h4>
          <p className="text-sm text-gray-600">{showtime.room?.roomName || 'N/A'}</p>
          {showtime.room?.cinema?.cinemaName && (
            <p className="text-xs text-gray-500">{showtime.room.cinema.cinemaName}</p>
          )}
        </div>
      </div>

      {/* Time info */}
      <div className="flex items-start space-x-3">
        <div className="flex-shrink-0">
          <ClockIcon className="h-6 w-6 text-gray-400" />
        </div>
        <div>
          <h4 className="text-sm font-medium text-gray-900">Thời gian</h4>
          <p className="text-sm text-gray-600">
            {formatDateTime(showtime.startTime)} - {formatDateTime(showtime.endTime)}
          </p>
        </div>
      </div>

      {/* Price info */}
      <div className="flex items-start space-x-3">
        <div className="flex-shrink-0">
          <CurrencyDollarIcon className="h-6 w-6 text-gray-400" />
        </div>
        <div>
          <h4 className="text-sm font-medium text-gray-900">Giá cơ bản</h4>
          <p className="text-sm text-gray-600">{formatPrice(showtime.basePrice)}</p>
        </div>
      </div>

      {/* Showtime seats info */}
      {showtime.showtimeSeats && showtime.showtimeSeats.length > 0 && (
        <div className="border-t pt-4">
          <h4 className="text-sm font-medium text-gray-900 mb-3">Thông tin ghế</h4>
          <div className="grid grid-cols-2 gap-4">
            <div className="flex items-center space-x-2">
              <CheckCircleIcon className="h-5 w-5 text-green-500" />
              <span className="text-sm text-gray-600">
                Có sẵn: {showtime.showtimeSeats.filter(seat => seat.status === 'AVAILABLE').length}
              </span>
            </div>
            <div className="flex items-center space-x-2">
              <XCircleIcon className="h-5 w-5 text-red-500" />
              <span className="text-sm text-gray-600">
                Đã đặt: {showtime.showtimeSeats.filter(seat => seat.status === 'BOOKED').length}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ShowtimeSeatInfo;
