import React, { useState, useEffect } from "react";
import {
  PlusIcon,
  CalendarIcon,
  ClockIcon,
  FilmIcon,
  BuildingOfficeIcon,
  CurrencyDollarIcon,
  PencilIcon,
  TrashIcon,
  EyeIcon,
  XMarkIcon,
  Cog6ToothIcon,
} from "@heroicons/react/24/outline";
import {
  getAllShowtimes,
  getMoviesForShowtime,
  getRoomsForShowtime,
  updateShowtimePrice,
  deleteShowtime,
  updateShowtime,
} from "../../services/showtimeService";
import { getDefaultShowtimePrice, updateDefaultShowtimePrice } from "../../services/adminService";
import toast from "react-hot-toast";
import AddShowtimeModal from "../../components/AddShowtimeModal";
import ShowtimeSeatInfo from "../../components/ShowtimeSeatInfo";
import SeatGrid from "../../components/SeatGrid";
import { formatDateTimeForDisplay, convertToISOString } from "../../utils/dateUtils";

const ShowtimeManagement = () => {
  const [showtimes, setShowtimes] = useState([]);
  const [movies, setMovies] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [error, setError] = useState(null);
  const [selectedShowtime, setSelectedShowtime] = useState(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [editingPrices, setEditingPrices] = useState({});
  const [defaultPrice, setDefaultPrice] = useState(50000);
  const [showDefaultPriceModal, setShowDefaultPriceModal] = useState(false);
  const [defaultPriceInput, setDefaultPriceInput] = useState("");
  const [updatingDefaultPrice, setUpdatingDefaultPrice] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editShowtime, setEditShowtime] = useState(null);
  const [editStartTime, setEditStartTime] = useState("");
  const [isUpdatingShowtime, setIsUpdatingShowtime] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  useEffect(() => {
    loadData();
    loadDefaultPrice();
  }, []);

  const loadDefaultPrice = async () => {
    try {
      const result = await getDefaultShowtimePrice();
      if (result.success && result.data?.defaultPrice) {
        setDefaultPrice(result.data.defaultPrice);
        setDefaultPriceInput(result.data.defaultPrice.toString());
      }
    } catch (err) {
      console.error("Failed to load default price:", err);
    }
  };

  const loadData = async () => {
    setLoading(true);
    setError(null);

    try {
      const [showtimesResult, moviesResult, roomsResult] = await Promise.all([
        getAllShowtimes(),
        getMoviesForShowtime(),
        getRoomsForShowtime(),
      ]);

      if (showtimesResult.success) {
        setShowtimes(showtimesResult.data || []);
      } else {
        setError(showtimesResult.message);
      }

      if (moviesResult.success) {
        setMovies(moviesResult.data || []);
      }

      if (roomsResult.success) {
        setRooms(roomsResult.data || []);
      } else {
        setError(`Lỗi tải phòng: ${roomsResult.message}`);
      }
    } catch (err) {
      setError("Có lỗi xảy ra khi tải dữ liệu");
    } finally {
      setLoading(false);
    }
  };

  const handleAddShowtime = () => {
    setShowAddModal(true);
  };

  const handleCloseModal = () => {
    setShowAddModal(false);
  };

  const handleShowtimeAdded = () => {
    setShowAddModal(false);
    loadData(); // Reload data after adding
  };

  // Bỏ xem chi tiết theo yêu cầu

  const handleCloseDetailModal = () => {
    setShowDetailModal(false);
    setSelectedShowtime(null);
  };
  const openDeleteModal = (showtime) => {
    setDeleteTarget(showtime);
    setShowDeleteModal(true);
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    const result = await deleteShowtime(deleteTarget.showtimeId);
    if (result.success) {
      await loadData();
      toast.success("Xóa suất chiếu thành công");
    } else {
      setError(result.message);
      toast.error(result.message);
    }
    setShowDeleteModal(false);
    setDeleteTarget(null);
  };

  const openEditModal = (showtime) => {
    setEditShowtime(showtime);
    // Pre-fill input with current start time (YYYY-MM-DDTHH:mm)
    try {
      const d = new Date(showtime.startTime);
      const pad = (n) => String(n).padStart(2, "0");
      const value = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
      setEditStartTime(value);
    } catch {}
    setShowEditModal(true);
  };

  const handleUpdateShowtime = async () => {
    if (!editShowtime) return;
    if (!editStartTime) {
      toast.error("Vui lòng chọn thời gian bắt đầu");
      return;
    }
    setIsUpdatingShowtime(true);
    try {
      // Convert datetime-local to LocalDateTime string format
      const startIso = convertToISOString(editStartTime);
      
      const payload = {
        movieId: editShowtime.movieId,
        roomId: editShowtime.roomId,
        startTime: startIso,
        // endTime sẽ được backend tự động tính dựa trên durationMin
      };
      
      const res = await updateShowtime(editShowtime.showtimeId, payload);
      if (res.success) {
        toast.success("Cập nhật suất chiếu thành công");
        setShowEditModal(false);
        setEditShowtime(null);
        setEditStartTime("");
        await loadData();
      } else {
        toast.error(res.message || "Cập nhật thất bại");
      }
    } catch (e) {
      console.error("Update showtime error:", e);
      toast.error("Có lỗi xảy ra khi cập nhật");
    } finally {
      setIsUpdatingShowtime(false);
    }
  };

  const handleUpdateDefaultPrice = async () => {
    const price = parseInt(defaultPriceInput, 10);
    if (isNaN(price) || price <= 0) {
      toast.error("Giá phải là số dương");
      return;
    }
    if (price < 1000) {
      toast.error("Giá tối thiểu là 1,000 VND");
      return;
    }

    setUpdatingDefaultPrice(true);
    try {
      const result = await updateDefaultShowtimePrice(price);
      if (result.success) {
        setDefaultPrice(price);
        setShowDefaultPriceModal(false);
        toast.success(result.message || "Cập nhật giá mặc định thành công");
      } else {
        toast.error(result.message || "Cập nhật giá mặc định thất bại");
      }
    } catch (err) {
      toast.error("Có lỗi xảy ra khi cập nhật giá mặc định");
    } finally {
      setUpdatingDefaultPrice(false);
    }
  };

  const handleSeatClick = (showtimeSeat) => {
    // Handle seat selection logic here
  };

  // Sử dụng utility function để parse và format date đúng timezone
  const formatDateTime = (dateTimeString) => {
    return formatDateTimeForDisplay(dateTimeString);
  };

  const formatPrice = (price) => {
    if (!price) return "N/A";
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
    }).format(price);
  };

  const handlePriceChange = (id, value) => {
    setEditingPrices((prev) => ({ ...prev, [id]: value }));
  };

  const handleSavePrice = async (showtime) => {
    const value = editingPrices[showtime.showtimeId] ?? showtime.basePrice;
    if (!value) {
      setError("Vui lòng nhập giá");
      return;
    }
    const num = parseInt(value, 10);
    if (isNaN(num) || num <= 0) {
      setError("Giá phải là số dương");
      return;
    }
    if (num < 1000) {
      setError("Giá tối thiểu là 1,000 VND");
      return;
    }
    
    try {
      const result = await updateShowtimePrice(showtime.showtimeId, num);
      if (result.success) {
        // Clear editing state for this showtime
        setEditingPrices((prev) => {
          const newState = { ...prev };
          delete newState[showtime.showtimeId];
          return newState;
        });
        await loadData();
      } else {
        setError(result.message || "Cập nhật giá thất bại");
      }
    } catch (err) {
      setError("Có lỗi xảy ra khi cập nhật giá");
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Quản lý suất chiếu
          </h1>
          <p className="text-gray-600">
            Quản lý các suất chiếu phim trong hệ thống
          </p>
          <p className="text-sm text-gray-500 mt-1">
            Phòng: {rooms.length} | Phim: {movies.length} | Giá mặc định: {formatPrice(defaultPrice)}
          </p>
        </div>
        <div className="flex items-center space-x-3">
          <button
            onClick={() => setShowDefaultPriceModal(true)}
            className="inline-flex items-center px-4 py-2 bg-gray-600 text-white text-sm font-medium rounded-lg hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 transition-colors"
          >
            <Cog6ToothIcon className="h-5 w-5 mr-2" />
            Giá mặc định
          </button>
          <button
            onClick={handleAddShowtime}
            className="inline-flex items-center px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors"
          >
            <PlusIcon className="h-5 w-5 mr-2" />
            Thêm suất chiếu
          </button>
        </div>
      </div>

      {/* Error message */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex">
            <div className="ml-3">
              <h3 className="text-sm font-medium text-red-800">Lỗi</h3>
              <div className="mt-2 text-sm text-red-700">{error}</div>
            </div>
          </div>
        </div>
      )}

      {/* Showtimes list */}
      <div className="bg-white shadow rounded-lg">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">
            Danh sách suất chiếu
          </h3>
        </div>

        {showtimes.length === 0 ? (
          <div className="text-center py-12">
            <CalendarIcon className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">
              Chưa có suất chiếu
            </h3>
            <p className="mt-1 text-sm text-gray-500">
              Backend chưa có endpoint lấy danh sách suất chiếu.
            </p>
            <p className="mt-1 text-sm text-gray-500">
              Bạn vẫn có thể thêm suất chiếu mới.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Phim
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Phòng
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Thời gian bắt đầu
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Thời gian kết thúc
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Giá cơ bản
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Thao tác
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {showtimes.map((showtime) => (
                  <tr key={showtime.showtimeId} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <FilmIcon className="h-5 w-5 text-gray-400 mr-3" />
                        <div>
                          <div className="text-sm font-medium text-gray-900">
                            {showtime.movieName || "N/A"}
                          </div>
                          <div className="text-sm text-gray-500">
                            {showtime.durationMin
                              ? `${showtime.durationMin} phút`
                              : "N/A"}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <BuildingOfficeIcon className="h-5 w-5 text-gray-400 mr-3" />
                        <div>
                          <div className="text-sm font-medium text-gray-900">
                            {showtime.roomName || "N/A"}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <ClockIcon className="h-5 w-5 text-gray-400 mr-3" />
                        <div className="text-sm text-gray-900">
                          {formatDateTime(showtime.startTime)}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <ClockIcon className="h-5 w-5 text-gray-400 mr-3" />
                        <div className="text-sm text-gray-900">
                          {formatDateTime(showtime.endTime)}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center space-x-2">
                        <CurrencyDollarIcon className="h-5 w-5 text-gray-400" />
                        <input
                          type="number"
                          min="1000"
                          step="500"
                          value={editingPrices[showtime.showtimeId] ?? showtime.basePrice ?? ""}
                          onChange={(e) => handlePriceChange(showtime.showtimeId, e.target.value)}
                          className="w-32 px-2 py-1 border rounded-md bg-white text-gray-900"
                        />
                        <button
                          onClick={() => handleSavePrice(showtime)}
                          className="px-2 py-1 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700"
                        >
                          Lưu
                        </button>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex space-x-2">
                        <button className="text-blue-600 hover:text-blue-900" title="Sửa" onClick={() => openEditModal(showtime)}>
                          <PencilIcon className="h-5 w-5" />
                        </button>
                        <button className="text-red-600 hover:text-red-900" title="Xóa" onClick={() => openDeleteModal(showtime)}>
                          <TrashIcon className="h-5 w-5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add Showtime Modal */}
      {showAddModal && (
        <AddShowtimeModal
          isOpen={showAddModal}
          onClose={handleCloseModal}
          onSuccess={handleShowtimeAdded}
          movies={movies}
          rooms={rooms}
        />
      )}

      {/* Default Price Modal */}
      {showDefaultPriceModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
            {/* Background overlay */}
            <div
              className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity"
              onClick={() => setShowDefaultPriceModal(false)}
            />

            {/* Modal panel */}
            <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
              <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-medium text-gray-900">
                    Thay đổi giá mặc định
                  </h3>
                  <button
                    onClick={() => setShowDefaultPriceModal(false)}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <XMarkIcon className="h-6 w-6" />
                  </button>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Giá mặc định khi tạo suất chiếu (VND) *
                    </label>
                    <div className="relative">
                      <input
                        type="number"
                        min="1000"
                        step="1000"
                        value={defaultPriceInput}
                        onChange={(e) => setDefaultPriceInput(e.target.value)}
                        className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white text-gray-900"
                        placeholder="Nhập giá mặc định"
                      />
                      <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                        <span className="text-gray-500 text-sm">VND</span>
                      </div>
                    </div>
                    <p className="mt-2 text-sm text-gray-500">
                      Giá tối thiểu: 1,000 VND
                    </p>
                    <p className="mt-1 text-sm text-gray-400">
                      Giá hiện tại: {formatPrice(defaultPrice)}
                    </p>
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
                <button
                  type="button"
                  onClick={handleUpdateDefaultPrice}
                  disabled={updatingDefaultPrice}
                  className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-blue-600 text-base font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 sm:ml-3 sm:w-auto sm:text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {updatingDefaultPrice ? "Đang cập nhật..." : "Cập nhật"}
                </button>
                <button
                  type="button"
                  onClick={() => setShowDefaultPriceModal(false)}
                  disabled={updatingDefaultPrice}
                  className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Hủy
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Edit Showtime Modal */}
      {showEditModal && editShowtime && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
            <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" onClick={() => setShowEditModal(false)} />
            <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
              <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-medium text-gray-900">Cập nhật suất chiếu</h3>
                  <button onClick={() => setShowEditModal(false)} className="text-gray-400 hover:text-gray-600">
                    <XMarkIcon className="h-6 w-6" />
                  </button>
                </div>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Thời gian bắt đầu *</label>
                    <input
                      type="datetime-local"
                      value={editStartTime}
                      onChange={(e) => setEditStartTime(e.target.value)}
                      className="w-full px-4 py-3 border-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white text-gray-900"
                    />
                  </div>
                </div>
              </div>
              <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
                <button
                  type="button"
                  onClick={handleUpdateShowtime}
                  disabled={isUpdatingShowtime}
                  className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-blue-600 text-base font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 sm:ml-3 sm:w-auto sm:text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isUpdatingShowtime ? "Đang lưu..." : "Lưu thay đổi"}
                </button>
                <button
                  type="button"
                  onClick={() => setShowEditModal(false)}
                  disabled={isUpdatingShowtime}
                  className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Hủy
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirm Modal */}
      {showDeleteModal && deleteTarget && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
            <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" onClick={() => setShowDeleteModal(false)} />
            <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
              <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                <h3 className="text-lg font-medium text-gray-900 mb-2">Xác nhận xóa suất chiếu</h3>
                <p className="text-sm text-gray-600">Bạn có chắc muốn xóa suất chiếu của phim "{deleteTarget.movieName}" không?</p>
              </div>
              <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
                <button
                  type="button"
                  onClick={confirmDelete}
                  className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-red-600 text-base font-medium text-white hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 sm:ml-3 sm:w-auto sm:text-sm"
                >
                  Xóa
                </button>
                <button
                  type="button"
                  onClick={() => setShowDeleteModal(false)}
                  className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
                >
                  Hủy
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Showtime Detail Modal */}
      {showDetailModal && selectedShowtime && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
            {/* Background overlay */}
            <div
              className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity"
              onClick={handleCloseDetailModal}
            />

            {/* Modal panel */}
            <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-4xl sm:w-full">
              <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-medium text-gray-900">
                    Chi tiết suất chiếu
                  </h3>
                  <button
                    onClick={handleCloseDetailModal}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <XMarkIcon className="h-6 w-6" />
                  </button>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Showtime Info */}
                  <ShowtimeSeatInfo showtime={selectedShowtime} />

                  {/* Seat Grid */}
                  <div className="bg-white rounded-lg shadow-md p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">
                      Sơ đồ ghế ngồi
                    </h3>
                    <SeatGrid
                      showtimeSeats={selectedShowtime.showtimeSeats || []}
                      onSeatClick={handleSeatClick}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ShowtimeManagement;
