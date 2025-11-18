import React from 'react';
import { 
  CheckCircleIcon, 
  XCircleIcon,
  UserIcon
} from '@heroicons/react/24/outline';

const SeatGrid = ({ showtimeSeats = [], onSeatClick }) => {
  if (!showtimeSeats || showtimeSeats.length === 0) {
    return (
      <div className="text-center py-8">
        <UserIcon className="mx-auto h-12 w-12 text-gray-400" />
        <h3 className="mt-2 text-sm font-medium text-gray-900">Chưa có ghế</h3>
        <p className="mt-1 text-sm text-gray-500">Chưa có thông tin ghế cho suất chiếu này.</p>
      </div>
    );
  }

  const formatPrice = (price) => {
    if (!price) return 'N/A';
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND'
    }).format(price);
  };

  const getSeatStatusColor = (status) => {
    switch (status) {
      case 'AVAILABLE':
        return 'bg-green-100 text-green-800 border-green-200 hover:bg-green-200';
      case 'BOOKED':
        return 'bg-red-100 text-red-800 border-red-200 cursor-not-allowed';
      case 'BLOCKED':
        return 'bg-gray-100 text-gray-800 border-gray-200 cursor-not-allowed';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getSeatStatusIcon = (status) => {
    switch (status) {
      case 'AVAILABLE':
        return <CheckCircleIcon className="h-4 w-4" />;
      case 'BOOKED':
        return <XCircleIcon className="h-4 w-4" />;
      default:
        return <UserIcon className="h-4 w-4" />;
    }
  };

  const isSeatClickable = (status) => {
    return status === 'AVAILABLE';
  };

  // Group seats by row
  const seatsByRow = showtimeSeats.reduce((acc, seat) => {
    const row = seat.seat?.rowNumber || 'Unknown';
    if (!acc[row]) {
      acc[row] = [];
    }
    acc[row].push(seat);
    return acc;
  }, {});

  const sortedRows = Object.keys(seatsByRow).sort();

  return (
    <div className="space-y-4">
      <div className="text-center">
        <h3 className="text-lg font-medium text-gray-900">Sơ đồ ghế ngồi</h3>
        <p className="text-sm text-gray-500">Màn hình</p>
        <div className="w-full h-2 bg-gray-300 rounded mt-2"></div>
      </div>

      <div className="space-y-2">
        {sortedRows.map((rowNumber) => (
          <div key={rowNumber} className="flex items-center space-x-2">
            <div className="w-8 text-sm font-medium text-gray-600 text-center">
              {rowNumber}
            </div>
            <div className="flex space-x-1">
              {seatsByRow[rowNumber]
                .sort((a, b) => (a.seat?.seatNumber || 0) - (b.seat?.seatNumber || 0))
                .map((showtimeSeat) => (
                  <button
                    key={showtimeSeat.showtimeSeatId}
                    onClick={() => isSeatClickable(showtimeSeat.status) && onSeatClick?.(showtimeSeat)}
                    disabled={!isSeatClickable(showtimeSeat.status)}
                    className={`
                      w-8 h-8 flex items-center justify-center text-xs font-medium rounded border-2 transition-colors
                      ${getSeatStatusColor(showtimeSeat.status)}
                    `}
                    title={`Ghế ${showtimeSeat.seat?.rowNumber}${showtimeSeat.seat?.seatNumber} - ${formatPrice(showtimeSeat.price)}`}
                  >
                    {getSeatStatusIcon(showtimeSeat.status)}
                  </button>
                ))}
            </div>
          </div>
        ))}
      </div>

      {/* Legend */}
      <div className="flex justify-center space-x-6 text-sm">
        <div className="flex items-center space-x-2">
          <div className="w-4 h-4 bg-green-100 border-2 border-green-200 rounded flex items-center justify-center">
            <CheckCircleIcon className="h-3 w-3 text-green-800" />
          </div>
          <span className="text-gray-600">Có sẵn</span>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-4 h-4 bg-red-100 border-2 border-red-200 rounded flex items-center justify-center">
            <XCircleIcon className="h-3 w-3 text-red-800" />
          </div>
          <span className="text-gray-600">Đã đặt</span>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-4 h-4 bg-gray-100 border-2 border-gray-200 rounded flex items-center justify-center">
            <UserIcon className="h-3 w-3 text-gray-800" />
          </div>
          <span className="text-gray-600">Bị khóa</span>
        </div>
      </div>
    </div>
  );
};

export default SeatGrid;
