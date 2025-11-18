import React, { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { getMovieDetail } from "../../services/movieService";
import ShowtimesModal from "../../components/ShowtimesModal";

const MovieDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [movie, setMovie] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [imageError, setImageError] = useState(false);
  const [showTrailer, setShowTrailer] = useState(false);
  const [showShowtimesModal, setShowShowtimesModal] = useState(false);
  const videoRef = useRef(null);

  useEffect(() => {
    const loadMovieDetail = async () => {
      try {
        setLoading(true);
        setError(null);
        const result = await getMovieDetail(id);

        if (result.success) {
          setMovie(result.data);
        } else {
          setError(result.message);
        }
      } catch (err) {
        setError("Có lỗi xảy ra khi tải chi tiết phim");
        console.error("Error loading movie detail:", err);
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      loadMovieDetail();
    }
  }, [id]);

  const handleImageError = () => {
    setImageError(true);
  };

  const getStatusText = (status) => {
    switch (status) {
      case "NOW_SHOWING":
        return "Đang chiếu";
      case "COMING_SOON":
        return "Sắp chiếu";
      case "ENDED":
        return "Đã kết thúc";
      default:
        return status;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "NOW_SHOWING":
        return "bg-gradient-to-r from-green-500 to-emerald-600";
      case "COMING_SOON":
        return "bg-gradient-to-r from-yellow-500 to-orange-500";
      case "ENDED":
        return "bg-gradient-to-r from-gray-500 to-gray-600";
      default:
        return "bg-gradient-to-r from-gray-500 to-gray-600";
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString("vi-VN", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  // Function to convert YouTube URL to embed URL
  const getYouTubeEmbedUrl = (url) => {
    if (!url) return null;

    // Extract video ID from various YouTube URL formats
    const regExp =
      /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
    const match = url.match(regExp);

    if (match && match[2].length === 11) {
      return `https://www.youtube.com/embed/${match[2]}?autoplay=1&mute=1&controls=1&showinfo=0&rel=0`;
    }

    return null;
  };

  // Auto-play trailer when component mounts
  useEffect(() => {
    if (movie && movie.trailerUrl) {
      setShowTrailer(true);
    }
  }, [movie]);

  // Handle video click to pause (hide video)
  const toggleTrailer = () => {
    setShowTrailer(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-cinema-primary to-gray-900 flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center"
        >
          <div className="spinner mx-auto mb-6"></div>
          <p className="text-white text-lg font-semibold">
            Đang tải thông tin phim...
          </p>
        </motion.div>
      </div>
    );
  }

  if (error || !movie) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-cinema-primary to-gray-900 flex items-center justify-center px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center max-w-md"
        >
          <div className="text-red-400 mb-6">
            <i className="fas fa-exclamation-triangle text-8xl"></i>
          </div>
          <h2 className="text-3xl font-bold text-white mb-4">
            Không thể tải thông tin phim
          </h2>
          <p className="text-gray-300 mb-8 text-lg">
            {error || "Phim không tồn tại"}
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button
              onClick={() => navigate("/")}
              className="btn-primary inline-flex items-center justify-center"
            >
              <i className="fas fa-home mr-2"></i>
              Về trang chủ
            </button>
            <button
              onClick={() => window.location.reload()}
              className="btn-secondary inline-flex items-center justify-center"
            >
              <i className="fas fa-redo mr-2"></i>
              Thử lại
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-cinema-primary to-gray-900">
      {/* Header */}
      <div className="glass-dark border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <motion.button
            onClick={() => navigate(-1)}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="flex items-center text-white/90 hover:text-white transition-colors group"
          >
            <i className="fas fa-arrow-left mr-2 group-hover:-translate-x-1 transition-transform"></i>
            <span className="font-semibold">Quay lại</span>
          </motion.button>
        </div>
      </div>

      {/* Hero Section with Poster */}
      <div className="relative">
        <div className="absolute inset-0 bg-gradient-to-t from-gray-900 via-gray-900/80 to-transparent z-10"></div>
        <div className="absolute inset-0 bg-gradient-to-r from-gray-900/90 via-transparent to-transparent z-10"></div>
        {!imageError && movie.posterUrl && (
          <div className="absolute inset-0 opacity-20">
            <img
              src={movie.posterUrl}
              alt={movie.movieName}
              className="w-full h-full object-cover"
            />
          </div>
        )}
        <div className="relative z-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-20">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-12"
          >
            {/* Movie Poster */}
            <div className="lg:col-span-1">
              <motion.div
                whileHover={{ scale: 1.05, rotateY: 5 }}
                className="relative"
              >
                {imageError ? (
                  <div className="w-full h-[600px] bg-gradient-to-br from-gray-800 to-gray-900 flex items-center justify-center rounded-2xl border border-white/10">
                    <div className="text-center text-gray-400">
                      <i className="fas fa-film text-8xl mb-4"></i>
                      <p className="text-xl">Không có hình ảnh</p>
                    </div>
                  </div>
                ) : (
                  <img
                    src={movie.posterUrl}
                    alt={movie.movieName}
                    className="w-full h-[600px] object-cover rounded-2xl shadow-2xl border-4 border-white/20"
                    onError={handleImageError}
                  />
                )}
                <div
                  className={`absolute top-6 right-6 ${getStatusColor(
                    movie.status
                  )} text-white px-4 py-2 rounded-full text-sm font-bold shadow-lg backdrop-blur-sm`}
                >
                  {getStatusText(movie.status)}
                </div>
              </motion.div>
            </div>

            {/* Movie Information */}
            <div className="lg:col-span-2 text-white">
              <motion.div
                initial={{ opacity: 0, x: -30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.8, delay: 0.2 }}
                className="space-y-6"
              >
                {/* Title */}
                <div>
                  <h1 className="text-4xl md:text-6xl font-bold mb-4 bg-gradient-to-r from-white via-white to-gray-300 bg-clip-text text-transparent">
                    {movie.movieName}
                  </h1>
                  <div className="flex items-center gap-4 text-gray-300">
                    <span>{movie.durationMin || "N/A"} phút</span>
                    <span>•</span>
                    <span>{formatDate(movie.releaseDate)}</span>
                  </div>
                </div>

                {/* Basic Info */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="glass-dark rounded-xl p-4 border border-white/10">
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Đạo diễn</p>
              <p className="text-lg font-semibold text-gray-900 dark:text-white">
                      {movie.director || "N/A"}
                    </p>
                  </div>
            <div className="glass-dark rounded-xl p-4 border border-white/10">
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Thể loại</p>
                    <div className="flex flex-wrap gap-2">
                      {movie.types && movie.types.length > 0 ? (
                        movie.types.map((type, index) => (
                          <span
                            key={index}
                      className="bg-cinema-accent/10 dark:bg-cinema-accent/20 text-cinema-accent px-3 py-1 rounded-full text-sm font-semibold border border-cinema-accent/30"
                          >
                            {type}
                          </span>
                        ))
                      ) : (
                  <span className="text-gray-800 dark:text-white">N/A</span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Actors */}
                <div className="glass-dark rounded-xl p-6 border border-white/10">
                  <h3 className="text-xl font-bold mb-3 text-gray-900 dark:text-white flex items-center gap-2">
                    <i className="fas fa-users text-cinema-accent"></i>
                    Diễn viên
                  </h3>
                  <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
                    {movie.actors || "N/A"}
                  </p>
                </div>

                {/* Movie Content */}
                <div className="glass-dark rounded-xl p-6 border border-white/10">
                  <h3 className="text-xl font-bold mb-3 text-gray-900 dark:text-white flex items-center gap-2">
                    <i className="fas fa-scroll text-cinema-accent"></i>
                    Nội dung phim
                  </h3>
                  <p className="text-gray-700 dark:text-gray-300 leading-relaxed text-lg">
                    {movie.movieContent || "N/A"}
                  </p>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-col sm:flex-row gap-4 pt-4">
                  <motion.button
                    onClick={() => setShowShowtimesModal(true)}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="btn-primary inline-flex items-center justify-center text-lg py-4 px-8"
                  >
                    <i className="fas fa-ticket-alt mr-3"></i>
                    Đặt vé ngay
                  </motion.button>
                  {movie.trailerUrl && (
                    <motion.button
                      onClick={() => setShowTrailer(!showTrailer)}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className="btn-secondary inline-flex items-center justify-center text-lg py-4 px-8"
                    >
                      <i
                        className={`fas fa-${
                          showTrailer ? "times" : "play"
                        } mr-3`}
                      ></i>
                      {showTrailer ? "Ẩn Trailer" : "Xem Trailer"}
                    </motion.button>
                  )}
                </div>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Trailer Section */}
      {movie && movie.trailerUrl && showTrailer && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="card-modern glass-dark border border-white/20"
          >
            <div className="p-6 lg:p-8">
              <div className="mb-6">
                <h2 className="text-3xl font-bold text-white flex items-center gap-3">
                  <i className="fas fa-play-circle text-cinema-accent text-4xl"></i>
                  Trailer phim
                </h2>
              </div>

              <div
                className="relative w-full cursor-pointer rounded-xl overflow-hidden shadow-2xl"
                style={{ paddingBottom: "56.25%" }}
                onClick={toggleTrailer}
              >
                <iframe
                  ref={videoRef}
                  className="absolute top-0 left-0 w-full h-full"
                  src={getYouTubeEmbedUrl(movie.trailerUrl)}
                  title={`Trailer - ${movie.movieName}`}
                  frameBorder="0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            </div>
          </motion.div>
        </div>
      )}

      {/* Additional Info */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="card-modern glass-dark border border-white/20 p-8"
        >
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-8 flex items-center gap-3">
            <i className="fas fa-info-circle text-cinema-accent"></i>
            Thông tin bổ sung
          </h2>
          
          <div className="space-y-6">
            {/* Thông tin cơ bản */}
            <div className="glass-dark rounded-xl p-6 border border-white/10 hover:border-cinema-accent/50 transition-all">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-full bg-cinema-accent/20 flex items-center justify-center">
                  <i className="fas fa-clock text-cinema-accent"></i>
                </div>
                <h3 className="font-semibold text-gray-700 dark:text-gray-400">Thời lượng</h3>
              </div>
              <p className="text-gray-900 dark:text-white text-lg font-medium">
                {movie.durationMin || "N/A"} phút
              </p>
            </div>

            {/* Thông tin kỹ thuật */}
            <div className="glass-dark rounded-xl p-6 border border-white/10">
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <i className="fas fa-cogs text-cinema-accent"></i>
                Thông tin kỹ thuật
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="p-4 bg-gray-900/50 rounded-lg">
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Định dạng</p>
                  <p className="text-gray-900 dark:text-white font-semibold">2D / 3D / IMAX</p>
                </div>
                <div className="p-4 bg-gray-900/50 rounded-lg">
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Ngôn ngữ</p>
                  <p className="text-gray-900 dark:text-white font-semibold">Tiếng Việt / Phụ đề</p>
                </div>
                <div className="p-4 bg-gray-900/50 rounded-lg">
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Độ phân giải</p>
                  <p className="text-gray-900 dark:text-white font-semibold">4K Ultra HD</p>
                </div>
                <div className="p-4 bg-gray-900/50 rounded-lg">
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Âm thanh</p>
                  <p className="text-gray-900 dark:text-white font-semibold">Dolby Atmos</p>
                </div>
              </div>
            </div>

            {/* Thông tin về rạp */}
            <div className="glass-dark rounded-xl p-6 border border-white/10">
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <i className="fas fa-building text-cinema-accent"></i>
                Thông tin rạp chiếu
              </h3>
              <div className="space-y-4">
                <div className="flex items-start gap-4">
                  <i className="fas fa-map-marker-alt text-cinema-accent mt-1"></i>
                  <div>
                    <p className="text-gray-900 dark:text-white font-semibold mb-1">Địa chỉ</p>
                    <p className="text-gray-700 dark:text-gray-300">
                      137 Nguyễn Văn Linh, P, Hải Châu, Đà Nẵng 084236, Việt Nam
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <i className="fas fa-phone text-cinema-accent mt-1"></i>
                  <div>
                    <p className="text-gray-900 dark:text-white font-semibold mb-1">Hotline</p>
                    <p className="text-gray-700 dark:text-gray-300">1900 1234 (Phục vụ 24/7)</p>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <i className="fas fa-envelope text-cinema-accent mt-1"></i>
                  <div>
                    <p className="text-gray-900 dark:text-white font-semibold mb-1">Email</p>
                    <p className="text-gray-700 dark:text-gray-300">support@cinemahay.com</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Khối "Loại phòng chiếu" đã được yêu cầu loại bỏ */}

            {/* Lưu ý */}
            <div className="glass-dark rounded-xl p-6 border border-cinema-accent/30 bg-cinema-accent/10">
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <i className="fas fa-exclamation-triangle text-cinema-accent"></i>
                Lưu ý quan trọng
              </h3>
              <ul className="space-y-2 text-gray-700 dark:text-gray-300">
                <li className="flex items-start gap-2">
                  <i className="fas fa-check-circle text-cinema-accent mt-1"></i>
                  <span>Vui lòng đến rạp trước 15 phút để làm thủ tục vào phòng chiếu</span>
                </li>
                <li className="flex items-start gap-2">
                  <i className="fas fa-check-circle text-cinema-accent mt-1"></i>
                  <span>Không được hoàn tiền hoặc đổi vé sau khi đã thanh toán</span>
                </li>
                <li className="flex items-start gap-2">
                  <i className="fas fa-check-circle text-cinema-accent mt-1"></i>
                  <span>Trẻ em dưới 13 tuổi cần có người lớn đi kèm</span>
                </li>
                <li className="flex items-start gap-2">
                  <i className="fas fa-check-circle text-cinema-accent mt-1"></i>
                  <span>Không được quay phim, chụp ảnh trong phòng chiếu</span>
                </li>
                <li className="flex items-start gap-2">
                  <i className="fas fa-check-circle text-cinema-accent mt-1"></i>
                  <span>Tắt điện thoại hoặc để chế độ im lặng khi xem phim</span>
                </li>
              </ul>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Showtimes Modal */}
      <ShowtimesModal
        isOpen={showShowtimesModal}
        onClose={() => setShowShowtimesModal(false)}
        movieId={id}
        movieName={movie?.movieName}
      />
    </div>
  );
};

export default MovieDetail;
