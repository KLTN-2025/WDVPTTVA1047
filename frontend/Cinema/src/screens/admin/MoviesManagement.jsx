import React, { useState, useEffect } from "react";
import {
  PlusIcon,
  PencilIcon,
  TrashIcon,
  EyeIcon,
  MagnifyingGlassIcon,
  FunnelIcon,
} from "@heroicons/react/24/outline";
import AddMovieModal from "../../components/AddMovieModal";
import UpdateMovieModal from "../../components/UpdateMovieModal";
import DeleteConfirmModal from "../../components/DeleteConfirmModal";
import {
  getAllMovies,
  deleteMovie,
  searchMoviesByName,
} from "../../services/movieService";
import toast from "react-hot-toast";
import { getOverviewStats, getMovieStats } from "../../services/adminService";

const MoviesManagement = () => {
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedMovie, setSelectedMovie] = useState(null);
  const [movieToDelete, setMovieToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("Tất cả");
  const [isSearching, setIsSearching] = useState(false);
  const [searchResults, setSearchResults] = useState([]);
  const [isSearchMode, setIsSearchMode] = useState(false);
  const [overview, setOverview] = useState(null);

  // Load movies from API
  useEffect(() => {
    const loadMovies = async () => {
      try {
        setLoading(true);
        setError(null);
        const result = await getAllMovies();

        if (result.success) {
          const baseMovies = result.data || [];
          // fetch stats per movie in parallel (best effort)
          const statsPromises = baseMovies.map((m) => getMovieStats(m.movieId));
          const statsResults = await Promise.allSettled(statsPromises);
          const statsMap = new Map();
          statsResults.forEach((r, idx) => {
            if (r.status === 'fulfilled' && r.value.success) {
              statsMap.set(baseMovies[idx].movieId, r.value.data);
            }
          });
          const merged = baseMovies.map((m) => {
            const s = statsMap.get(m.movieId);
            return {
              ...m,
              ticketsSold: s?.ticketsSold || 0,
              revenue: s?.revenue || 0,
            };
          });
          setMovies(merged);
          // overview
          const ov = await getOverviewStats();
          if (ov.success) setOverview(ov.data);
        } else {
          setError(result.message);
        }
      } catch (err) {
        setError("Có lỗi xảy ra khi tải danh sách phim");
        console.error("Error loading movies:", err);
      } finally {
        setLoading(false);
      }
    };

    loadMovies();
  }, []);

  // Handle search functionality
  const handleSearch = async (searchValue) => {
    if (!searchValue.trim()) {
      // Nếu search term rỗng, quay về danh sách tất cả phim
      setIsSearchMode(false);
      setSearchResults([]);
      return;
    }

    setIsSearching(true);
    try {
      const result = await searchMoviesByName(searchValue.trim());

      if (result.success) {
        setSearchResults(result.data || []);
        setIsSearchMode(true);
        if (result.data && result.data.length === 0) {
          toast.info("Không tìm thấy phim phù hợp");
        }
      } else {
        toast.error(result.message || "Có lỗi xảy ra khi tìm kiếm");
        setSearchResults([]);
        setIsSearchMode(false);
      }
    } catch (error) {
      console.error("Search error:", error);
      toast.error("Có lỗi xảy ra khi tìm kiếm phim");
      setSearchResults([]);
      setIsSearchMode(false);
    } finally {
      setIsSearching(false);
    }
  };

  // Debounced search function
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (searchTerm.trim()) {
        handleSearch(searchTerm);
      } else {
        setIsSearchMode(false);
        setSearchResults([]);
      }
    }, 500); // Debounce 500ms

    return () => clearTimeout(timeoutId);
  }, [searchTerm]);

  // Get movies to display (either search results or all movies)
  const getDisplayMovies = () => {
    if (isSearchMode) {
      return searchResults;
    }
    return movies;
  };

  const filteredMovies = getDisplayMovies().filter((movie) => {
    // Nếu đang ở search mode, không cần filter thêm
    if (isSearchMode) {
      const matchesFilter =
        filterStatus === "Tất cả" ||
        getVietnameseStatus(movie.status) === filterStatus;
      return matchesFilter;
    }

    // Nếu không phải search mode, filter như cũ
    const matchesSearch =
      movie.movieName &&
      movie.movieName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter =
      filterStatus === "Tất cả" ||
      getVietnameseStatus(movie.status) === filterStatus;
    return matchesSearch && matchesFilter;
  });

  // Map API status to Vietnamese
  const getVietnameseStatus = (status) => {
    const statusMap = {
      NOW_SHOWING: "Đang chiếu",
      COMING_SOON: "Sắp chiếu",
      ARCHIVED: "Đã lưu trữ",
    };
    return statusMap[status] || "Chưa xác định";
  };

  const getStatusBadge = (status) => {
    const statusClasses = {
      "Đang chiếu": "bg-green-100 text-green-800",
      "Sắp chiếu": "bg-yellow-100 text-yellow-800",
      "Đã lưu trữ": "bg-gray-100 text-gray-800",
    };

    const displayStatus = getVietnameseStatus(status);

    return (
      <span
        className={`px-2 py-1 text-xs font-medium rounded-full ${
          statusClasses[displayStatus] || "bg-gray-100 text-gray-800"
        }`}
      >
        {displayStatus}
      </span>
    );
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
    }).format(amount);
  };

  const handleAddMovieSuccess = async () => {
    try {
      setLoading(true);
      setError(null);
      const result = await getAllMovies();

      if (result.success) {
        setMovies(result.data || []);
      } else {
        setError(result.message);
      }
    } catch (err) {
      setError("Có lỗi xảy ra khi tải lại danh sách phim");
      console.error("Error reloading movies:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateMovie = (movie) => {
    setSelectedMovie(movie);
    setIsUpdateModalOpen(true);
  };

  const handleUpdateSuccess = async () => {
    try {
      setLoading(true);
      setError(null);
      const result = await getAllMovies();

      if (result.success) {
        setMovies(result.data || []);
      } else {
        setError(result.message);
      }
    } catch (err) {
      setError("Có lỗi xảy ra khi tải lại danh sách phim");
      console.error("Error reloading movies:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteMovie = (movie) => {
    setMovieToDelete(movie);
    setIsDeleteModalOpen(true);
  };

  // Confirm delete movie
  const confirmDeleteMovie = async () => {
    if (!movieToDelete) return;

    setIsDeleting(true);
    try {
      const result = await deleteMovie(movieToDelete.movieId);

      if (result.success) {
        toast.success(result.message || "Xóa phim thành công");
        await handleAddMovieSuccess(); // Reload movies list
        setIsDeleteModalOpen(false);
        setMovieToDelete(null);
      } else {
        toast.error(result.message || "Có lỗi xảy ra khi xóa phim");
      }
    } catch (error) {
      console.error("Error deleting movie:", error);
      toast.error("Có lỗi xảy ra khi xóa phim");
    } finally {
      setIsDeleting(false);
    }
  };

  // Cancel delete
  const cancelDelete = () => {
    setIsDeleteModalOpen(false);
    setMovieToDelete(null);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Quản lý phim</h1>
          <p className="text-gray-600">
            Quản lý danh sách phim và thông tin chi tiết
          </p>
        </div>
        <button
          onClick={() => setIsAddModalOpen(true)}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center space-x-2"
        >
          <PlusIcon className="h-5 w-5" />
          <span>Thêm phim mới</span>
        </button>
      </div>

      {/* Loading and Error States */}
      {(loading || isSearching) && (
        <div className="bg-white p-8 rounded-lg shadow text-center">
          <div className="text-gray-600">
            {isSearching
              ? "Đang tìm kiếm phim..."
              : "Đang tải danh sách phim..."}
          </div>
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 p-4 rounded-lg">
          <div className="text-red-700">Lỗi: {error}</div>
          <button
            onClick={() => window.location.reload()}
            className="mt-2 text-sm text-red-600 hover:text-red-800 underline"
          >
            Thử lại
          </button>
        </div>
      )}

      {/* Summary Stats */}
      {!loading && !error && !isSearching && !isSearchMode && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white p-4 rounded-lg shadow">
            <div className="text-sm font-medium text-gray-500">
              Tổng số phim
            </div>
            <div className="text-2xl font-bold text-gray-900">
              {movies.length}
            </div>
          </div>
          <div className="bg-white p-4 rounded-lg shadow">
            <div className="text-sm font-medium text-gray-500">Đang chiếu</div>
            <div className="text-2xl font-bold text-green-600">
              {movies.filter((m) => m.status === "NOW_SHOWING").length}
            </div>
          </div>
          <div className="bg-white p-4 rounded-lg shadow">
            <div className="text-sm font-medium text-gray-500">Sắp chiếu</div>
            <div className="text-2xl font-bold text-yellow-600">
              {movies.filter((m) => m.status === "COMING_SOON").length}
            </div>
          </div>
        </div>
      )}

      {/* Movies Table */}
      {!loading && !error && !isSearching && (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Phim
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Thể loại
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Thời lượng
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Diễn viên
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Trạng thái
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Vé đã bán
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Doanh thu
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Thao tác
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredMovies.map((movie) => (
                  <tr key={movie.movieId} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 h-12 w-8 bg-gray-200 rounded mr-4">
                          {movie.posterUrl && (
                            <img
                              src={movie.posterUrl}
                              alt={movie.movieName}
                              className="h-12 w-8 object-cover rounded"
                            />
                          )}
                        </div>
                        <div>
                          <div className="text-sm font-medium text-gray-900">
                            {movie.movieName || "Chưa có tiêu đề"}
                          </div>
                          <div className="text-sm text-gray-500">
                            {movie.director || "Chưa có đạo diễn"}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {movie.types && movie.types.length > 0
                        ? movie.types.join(", ")
                        : "Chưa có thể loại"}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {movie.durationMin
                        ? `${movie.durationMin} phút`
                        : "Chưa có thời lượng"}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {movie.actors || "Chưa có diễn viên"}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {getStatusBadge(movie.status)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {(movie.ticketsSold || 0).toLocaleString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {formatCurrency(movie.revenue || 0)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex space-x-2">
                        <button
                          className="text-blue-600 hover:text-blue-900"
                          title="Xem chi tiết"
                        >
                          <EyeIcon className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleUpdateMovie(movie)}
                          className="text-indigo-600 hover:text-indigo-900"
                          title="Chỉnh sửa"
                        >
                          <PencilIcon className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteMovie(movie)}
                          className="text-red-600 hover:text-red-900"
                          title="Xóa phim"
                        >
                          <TrashIcon className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add Movie Modal */}
      <AddMovieModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onSuccess={handleAddMovieSuccess}
      />

      {/* Update Movie Modal */}
      <UpdateMovieModal
        isOpen={isUpdateModalOpen}
        onClose={() => {
          setIsUpdateModalOpen(false);
          setSelectedMovie(null);
        }}
        movie={selectedMovie}
        onUpdateSuccess={handleUpdateSuccess}
      />

      {/* Delete Confirmation Modal */}
      <DeleteConfirmModal
        isOpen={isDeleteModalOpen}
        onClose={cancelDelete}
        onConfirm={confirmDeleteMovie}
        title="Xác nhận xóa phim"
        message="Bạn có chắc chắn muốn xóa phim này?"
        itemName={movieToDelete?.movieName}
        isLoading={isDeleting}
      />
    </div>
  );
};

export default MoviesManagement;
