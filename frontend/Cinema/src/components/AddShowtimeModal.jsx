import React, { useState, useEffect } from "react";
import {
  XMarkIcon,
  CalendarIcon,
  ClockIcon,
  FilmIcon,
  BuildingOfficeIcon,
  CurrencyDollarIcon,
  ExclamationTriangleIcon,
  CheckCircleIcon,
} from "@heroicons/react/24/outline";
import { addShowtime } from "../services/showtimeService";
import {
  convertToISOString,
  getCurrentDateTimeLocal,
  debugTimezone,
  testTimezoneConversion,
} from "../utils/dateUtils";

const AddShowtimeModal = ({
  isOpen,
  onClose,
  onSuccess,
  movies = [],
  rooms = [],
}) => {
  const [formData, setFormData] = useState({
    movieId: "",
    roomId: "",
    startTime: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [selectedMovie, setSelectedMovie] = useState(null);
  const [validationErrors, setValidationErrors] = useState({});

  useEffect(() => {
    if (isOpen) {
      // Reset form when modal opens
      setFormData({
        movieId: "",
        roomId: "",
        startTime: "",
      });
      setError(null);
      setSelectedMovie(null);
      setValidationErrors({});
    }
  }, [isOpen]);

  useEffect(() => {
    // Hiển thị thông tin thời lượng phim cho user
    if (formData.movieId) {
      const movie = movies.find(
        (m) => m.movieId === parseInt(formData.movieId)
      );
      if (movie && movie.durationMin) {
        setSelectedMovie(movie);
        console.log(
          `Phim "${movie.movieName}" có thời lượng ${movie.durationMin} phút`
        );
        console.log("Backend sẽ tự động tính thời gian kết thúc");
      }
    }
  }, [formData.movieId, movies]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    // Clear validation error when user starts typing
    if (validationErrors[name]) {
      setValidationErrors((prev) => ({
        ...prev,
        [name]: null,
      }));
    }

    // Clear general error
    if (error) {
      setError(null);
    }
  };

  const validateForm = () => {
    const errors = {};

    // Validate movie selection
    if (!formData.movieId) {
      errors.movieId = "Vui lòng chọn phim";
    }

    // Validate room selection
    if (!formData.roomId) {
      errors.roomId = "Vui lòng chọn phòng chiếu";
    }

    // Validate start time
    if (!formData.startTime) {
      errors.startTime = "Vui lòng chọn thời gian bắt đầu";
    } else {
      const startTime = new Date(formData.startTime);
      const now = new Date();
      if (startTime <= now) {
        errors.startTime = "Thời gian bắt đầu phải lớn hơn thời điểm hiện tại";
      }

      // Additional validation for timezone
      if (isNaN(startTime.getTime())) {
        errors.startTime = "Thời gian không hợp lệ";
      }
    }

    // Base price sẽ dùng mặc định ở backend

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      // Validate form
      if (!validateForm()) {
        setLoading(false);
        return;
      }

      // Prepare data for API
      // Convert startTime to ISO string to ensure proper timezone handling
      const isoStartTime = convertToISOString(formData.startTime);

      // Debug timezone information
      debugTimezone();
      testTimezoneConversion(formData.startTime);

      const showtimeData = {
        movieId: parseInt(formData.movieId),
        roomId: parseInt(formData.roomId),
        startTime: isoStartTime, // Send as LocalDateTime string
      };

      // Backend sẽ tự động tính endTime dựa trên thời lượng phim

      console.log("Submitting showtime data:", showtimeData);

      const result = await addShowtime(showtimeData);

      if (result.success) {
        onSuccess();
      } else {
        setError(result.message || "Có lỗi xảy ra khi thêm suất chiếu");
      }
    } catch (err) {
      console.error("Add showtime error:", err);
      setError("Có lỗi xảy ra khi thêm suất chiếu");
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    if (!loading) {
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
        {/* Background overlay */}
        <div
          className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity"
          onClick={handleClose}
        />

        {/* Modal panel */}
        <div className="inline-block align-bottom bg-white rounded-2xl text-left overflow-hidden shadow-2xl transform transition-all sm:my-8 sm:align-middle sm:max-w-2xl sm:w-full">
          <form onSubmit={handleSubmit}>
            {/* Header */}
            <div className="bg-gradient-to-r from-blue-600 to-blue-700 px-8 pt-8 pb-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <CalendarIcon className="h-8 w-8 text-white" />
                  </div>
                  <div className="ml-4">
                    <h3 className="text-2xl font-bold text-white">
                      Thêm suất chiếu mới
                    </h3>
                    <p className="text-blue-100 mt-1">
                      Tạo suất chiếu phim cho rạp chiếu
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleClose}
                  className="text-white hover:text-blue-200 transition-colors"
                  disabled={loading}
                >
                  <XMarkIcon className="h-8 w-8" />
                </button>
              </div>
            </div>

            {/* Content */}
            <div className="px-8 py-8 bg-gray-50">
              {/* Error message */}
              {error && (
                <div className="mb-6 bg-red-50 border-l-4 border-red-400 p-4 rounded-r-lg">
                  <div className="flex">
                    <div className="flex-shrink-0">
                      <ExclamationTriangleIcon className="h-5 w-5 text-red-400" />
                    </div>
                    <div className="ml-3">
                      <h3 className="text-sm font-medium text-red-800">Lỗi</h3>
                      <div className="mt-2 text-sm text-red-700">{error}</div>
                    </div>
                  </div>
                </div>
              )}

              {/* Form fields */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Movie selection */}
                <div className="md:col-span-2">
                  <label className="block text-sm font-semibold text-gray-700 mb-3">
                    <FilmIcon className="h-5 w-5 inline mr-2 text-blue-600" />
                    Phim *
                  </label>
                  <select
                    name="movieId"
                    value={formData.movieId}
                    onChange={handleInputChange}
                    className={`w-full px-4 py-3 border-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all bg-white text-gray-900 ${
                      validationErrors.movieId
                        ? "border-red-300 bg-red-50"
                        : "border-gray-300 hover:border-gray-400"
                    }`}
                    required
                  >
                    <option value="" className="text-gray-900">Chọn phim</option>
                    {movies.map((movie) => (
                      <option key={movie.movieId} value={movie.movieId} className="text-gray-900">
                        {movie.movieName} (
                        {movie.durationMin
                          ? `${movie.durationMin} phút`
                          : "N/A"}
                        )
                      </option>
                    ))}
                  </select>
                  {validationErrors.movieId && (
                    <p className="mt-2 text-sm text-red-600 flex items-center">
                      <ExclamationTriangleIcon className="h-4 w-4 mr-1" />
                      {validationErrors.movieId}
                    </p>
                  )}
                </div>

                {/* Room selection */}
                <div className="md:col-span-2">
                  <label className="block text-sm font-semibold text-gray-700 mb-3">
                    <BuildingOfficeIcon className="h-5 w-5 inline mr-2 text-blue-600" />
                    Phòng chiếu *
                  </label>
                  <select
                    name="roomId"
                    value={formData.roomId}
                    onChange={handleInputChange}
                    className={`w-full px-4 py-3 border-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all bg-white text-gray-900 ${
                      validationErrors.roomId
                        ? "border-red-300 bg-red-50"
                        : "border-gray-300 hover:border-gray-400"
                    }`}
                    required
                  >
                    <option value="" className="text-gray-900">Chọn phòng</option>
                    {rooms.map((room) => (
                      <option key={room.roomId} value={room.roomId} className="text-gray-900">
                        {room.roomName} -{" "}
                        {room.cinema?.cinemaName || room.cinemaName || "N/A"}
                      </option>
                    ))}
                  </select>
                  {validationErrors.roomId && (
                    <p className="mt-2 text-sm text-red-600 flex items-center">
                      <ExclamationTriangleIcon className="h-4 w-4 mr-1" />
                      {validationErrors.roomId}
                    </p>
                  )}
                </div>

                {/* Start time */}
                <div className="md:col-span-2">
                  <label className="block text-sm font-semibold text-gray-700 mb-3">
                    <ClockIcon className="h-5 w-5 inline mr-2 text-blue-600" />
                    Thời gian bắt đầu *
                  </label>
                  <input
                    type="datetime-local"
                    name="startTime"
                    value={formData.startTime}
                    onChange={handleInputChange}
                    className={`w-full px-4 py-3 border-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all bg-white text-gray-900 placeholder-gray-400 ${
                      validationErrors.startTime
                        ? "border-red-300 bg-red-50"
                        : "border-gray-300 hover:border-gray-400"
                    }`}
                    required
                  />
                  {validationErrors.startTime && (
                    <p className="mt-2 text-sm text-red-600 flex items-center">
                      <ExclamationTriangleIcon className="h-4 w-4 mr-1" />
                      {validationErrors.startTime}
                    </p>
                  )}
                  <p className="mt-2 text-sm text-gray-500 flex items-center">
                    <CheckCircleIcon className="h-4 w-4 mr-1 text-green-500" />
                    Thời gian kết thúc sẽ được tự động tính dựa trên thời lượng
                    phim
                    {selectedMovie && (
                      <span className="ml-2 text-blue-600 font-medium">
                        ({selectedMovie.durationMin} phút)
                      </span>
                    )}
                  </p>
                </div>

                {/* Base price removed - dùng giá mặc định ở backend */}
              </div>
            </div>

            {/* Footer */}
            <div className="bg-white px-8 py-6 border-t border-gray-200">
              <div className="flex justify-end space-x-4">
                <button
                  type="button"
                  onClick={handleClose}
                  disabled={loading}
                  className="px-6 py-3 border-2 border-gray-300 text-gray-700 font-medium rounded-xl hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-gray-500 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-8 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white font-semibold rounded-xl hover:from-blue-700 hover:to-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
                >
                  {loading ? (
                    <div className="flex items-center">
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                      Đang thêm...
                    </div>
                  ) : (
                    "Thêm suất chiếu"
                  )}
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AddShowtimeModal;
