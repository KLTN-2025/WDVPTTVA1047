import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Link, useLocation } from "react-router-dom";
import MovieCard from "../../components/MovieCard";
import {
  getNowShowingMovies,
  getPublicMovieTypes,
  searchFilterMovies,
} from "../../services/movieService";
import AIChatBox from "../../components/AIChatBox";

const Home = () => {
  const location = useLocation();
  const isMoviesPage = location.pathname === "/movies";
  const [allMovies, setAllMovies] = useState([]);
  const [featuredMovies, setFeaturedMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const moviesPerPage = 20;
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [selectedGenres, setSelectedGenres] = useState([]);
  const [availableGenres, setAvailableGenres] = useState([]);
  const [showGenres, setShowGenres] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);

  // Reset to page 1 when switching between home and movies page
  useEffect(() => {
    setCurrentPage(1);
  }, [isMoviesPage]);

  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, selectedGenres]);

  // Debounce search input
  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(searchTerm), 500);
    return () => clearTimeout(t);
  }, [searchTerm]);

  useEffect(() => {
    const loadMovies = async () => {
      try {
        setLoading(true);
        setError(null);
        // Load public types if not loaded
        if (availableGenres.length === 0) {
          try {
            const typesRes = await getPublicMovieTypes();
            if (typesRes.success && Array.isArray(typesRes.data)) {
              setAvailableGenres(typesRes.data);
            }
          } catch (e) {
            // ignore
          }
        }

        // Use public search/filter API when filters present
        const hasFilters =
          (debouncedSearch && debouncedSearch.trim().length > 0) ||
          (selectedGenres && selectedGenres.length > 0);
        const result = hasFilters
          ? await searchFilterMovies({
              keyword: debouncedSearch,
              types: selectedGenres,
            })
          : await getNowShowingMovies();

        if (result.success) {
          // Map API data to MovieCard format
          const moviesData = result.data || [];
          let mappedMovies = moviesData.map((movie) => ({
            id: movie.movieId,
            title: movie.movieName,
            poster: movie.posterUrl,
            genre:
              movie.types && movie.types.length > 0
                ? movie.types.join(", ")
                : "Chưa có thể loại",
            duration: movie.durationMin,
            rating: 0, // API doesn't provide rating
            releaseDate: movie.releaseDate,
            price: 120000, // Default price
          }));

          // Fallback build genres if public types not loaded
          if (availableGenres.length === 0) {
            const genresSet = new Set();
            moviesData.forEach((m) => {
              if (Array.isArray(m.types)) {
                m.types.forEach((t) => {
                  if (t && typeof t === "string") genresSet.add(t);
                });
              }
            });
            const built = Array.from(genresSet).sort();
            if (built.length > 0) setAvailableGenres(built);
          }

          // Sort by release date (newest first)
          mappedMovies.sort((a, b) => {
            const dateA = new Date(a.releaseDate || 0);
            const dateB = new Date(b.releaseDate || 0);
            return dateB - dateA;
          });

          // Save full list before filtering/pagination
          setAllMovies(mappedMovies);

          if (isMoviesPage) {
            const total = mappedMovies.length;
            setTotalPages(Math.ceil(total / moviesPerPage));
            const startIndex = (currentPage - 1) * moviesPerPage;
            const endIndex = startIndex + moviesPerPage;
            setFeaturedMovies(mappedMovies.slice(startIndex, endIndex));
          } else {
            setFeaturedMovies(mappedMovies);
          }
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
  }, [isMoviesPage, currentPage, debouncedSearch, selectedGenres]);

  // Re-apply filters/pagination when search/filter changes or when allMovies changes
  useEffect(() => {
    if (isMoviesPage) {
      const total = (allMovies || []).length;
      setTotalPages(Math.max(1, Math.ceil(total / moviesPerPage)));
      const startIndex = (currentPage - 1) * moviesPerPage;
      const endIndex = startIndex + moviesPerPage;
      setFeaturedMovies((allMovies || []).slice(startIndex, endIndex));
    } else {
      setFeaturedMovies(allMovies || []);
    }
  }, [allMovies, isMoviesPage, currentPage]);

  const toggleGenre = (genre) => {
    setSelectedGenres((prev) =>
      prev.includes(genre) ? prev.filter((g) => g !== genre) : [...prev, genre]
    );
  };

  return (
    <>
      {/* Hero Section */}
      <section className="relative bg-dark-gradient text-white overflow-hidden">
        <div className="absolute inset-0">
          <div className="absolute inset-0 bg-gradient-to-br from-cinema-primary/90 via-cinema-secondary/80 to-cinema-primary/90"></div>
          <div className="absolute top-0 left-0 w-full h-full opacity-10">
            <div className="absolute top-20 left-20 w-72 h-72 bg-cinema-accent rounded-full mix-blend-multiply filter blur-3xl animate-pulse"></div>
            <div
              className="absolute bottom-20 right-20 w-96 h-96 bg-purple-500 rounded-full mix-blend-multiply filter blur-3xl animate-pulse"
              style={{ animationDelay: "2s" }}
            ></div>
          </div>
        </div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-32">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center"
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="inline-block mb-6"
            >
              <div className="w-20 h-20 bg-cinema-gradient rounded-full flex items-center justify-center mx-auto shadow-cinema-lg">
                <i className="fas fa-film text-white text-3xl"></i>
              </div>
            </motion.div>
            <h1 className="text-5xl md:text-7xl font-bold mb-6 bg-gradient-to-r from-white via-cinema-gold to-white bg-clip-text text-transparent">
              Chào mừng đến với{" "}
              <span className="text-cinema-accent">CinemaHay</span>
            </h1>
            <p className="text-xl md:text-2xl mb-10 text-gray-200 max-w-3xl mx-auto leading-relaxed">
              Trải nghiệm những bộ phim hay nhất với chất lượng hình ảnh và âm
              thanh tuyệt vời
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button
                onClick={() => {
                  const moviesSection =
                    document.getElementById("movies-section");
                  if (moviesSection) {
                    moviesSection.scrollIntoView({
                      behavior: "smooth",
                      block: "start",
                    });
                  }
                }}
                className="btn-primary inline-flex items-center justify-center group"
              >
                <i className="fas fa-ticket-alt mr-2 group-hover:rotate-12 transition-transform"></i>
                Xem phim
              </button>
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                  "137 Nguyễn Văn Linh, P, Hải Châu, Đà Nẵng 084236, Việt Nam"
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-secondary inline-flex items-center justify-center"
              >
                <i className="fas fa-map-marker-alt mr-2"></i>
                Tìm rạp
              </a>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Featured Movies */}
      <section
        id="movies-section"
        className="py-20 bg-gradient-to-b from-white via-gray-50/30 to-white dark:from-gray-900 dark:via-gray-800/30 dark:to-gray-900 transition-colors duration-300"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="text-center mb-16"
          >
            <div className="inline-block mb-4">
              <span className="text-cinema-accent dark:text-orange-400 text-sm font-bold uppercase tracking-wider">
                Phim hot
              </span>
            </div>
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-4 bg-gradient-to-r from-gray-900 via-cinema-primary to-gray-900 dark:from-white dark:via-gray-300 dark:to-white bg-clip-text text-transparent">
              Phim đang chiếu
            </h2>
            <p className="text-lg text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
              Khám phá những bộ phim mới nhất và hot nhất hiện tại
            </p>
          </motion.div>

          {/* Search & Filters - always visible */}
          <div className="mb-8">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div className="relative flex-1">
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full px-4 py-3 pl-11 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-cinema-accent focus:border-transparent text-gray-900 placeholder-gray-500 dark:bg-gray-800 dark:border-gray-700 dark:text-white dark:placeholder-gray-400"
                  placeholder="Tìm phim theo tên..."
                />
                <i className="fas fa-search absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"></i>
              </div>
              <div className="flex justify-start md:justify-end">
                <button
                  type="button"
                  onClick={() => setShowGenres((s) => !s)}
                  className="px-4 py-2 rounded-lg border border-gray-300 bg-white hover:bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-200 dark:border-gray-700 dark:hover:bg-gray-700"
                >
                  <i className="fas fa-tags mr-2"></i>
                  Thể loại
                </button>
              </div>
            </div>
            {showGenres && availableGenres.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-2">
                {availableGenres.map((genre) => {
                  const active = selectedGenres.includes(genre);
                  return (
                    <button
                      key={genre}
                      onClick={() => toggleGenre(genre)}
                      className={`px-3 py-1.5 rounded-full text-sm border transition-colors ${
                        active
                          ? "bg-cinema-accent text-white border-cinema-accent"
                          : "bg-white text-gray-700 border-gray-300 hover:bg-gray-100 dark:bg-gray-800 dark:text-gray-200 dark:border-gray-700 dark:hover:bg-gray-700"
                      }`}
                      title={genre}
                    >
                      {genre}
                    </button>
                  );
                })}
                {selectedGenres.length > 0 && (
                  <button
                    onClick={() => setSelectedGenres([])}
                    className="ml-2 px-3 py-1.5 rounded-full text-sm bg-gray-100 hover:bg-gray-200 text-gray-700 border border-gray-300 dark:bg-gray-700 dark:hover:bg-gray-600 dark:text-gray-200 dark:border-gray-600"
                  >
                    Xóa bộ lọc
                  </button>
                )}
              </div>
            )}
          </div>

          {loading ? (
            <div className="flex justify-center items-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cinema-accent"></div>
            </div>
          ) : error ? (
            <div className="text-center py-12">
              <div className="text-red-600 mb-4">
                <i className="fas fa-exclamation-triangle text-4xl"></i>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Không thể tải danh sách phim
              </h3>
              <p className="text-gray-600 mb-4">{error}</p>
              <button
                onClick={() => window.location.reload()}
                className="bg-cinema-accent hover:bg-orange-600 text-white px-6 py-2 rounded-lg font-semibold transition-colors"
              >
                Thử lại
              </button>
            </div>
          ) : featuredMovies.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-gray-400 mb-4">
                <i className="fas fa-film text-4xl"></i>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Chưa có phim nào
              </h3>
              <p className="text-gray-600">
                Hiện tại chưa có phim nào đang chiếu
              </p>
            </div>
          ) : (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.8, delay: 0.4 }}
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
              >
                {featuredMovies.map((movie) => (
                  <MovieCard key={movie.id} movie={movie} />
                ))}
              </motion.div>
            </>
          )}

          {isMoviesPage && totalPages > 1 && (
            <div className="flex justify-center items-center mt-16 space-x-2">
              <button
                onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
                className={`px-4 py-2 rounded-lg font-semibold transition-colors ${
                  currentPage === 1
                    ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                    : "bg-cinema-accent text-white hover:bg-orange-600"
                }`}
              >
                <i className="fas fa-chevron-left mr-2"></i>
                Trước
              </button>

              <div className="flex items-center space-x-2">
                {Array.from({ length: totalPages }, (_, i) => i + 1)
                  .filter((page) => {
                    // Show first page, last page, current page, and pages around current
                    if (page === 1 || page === totalPages) return true;
                    if (Math.abs(page - currentPage) <= 1) return true;
                    return false;
                  })
                  .map((page, index, array) => {
                    // Add ellipsis if needed
                    const showEllipsisBefore =
                      index > 0 && array[index - 1] !== page - 1;
                    return (
                      <React.Fragment key={page}>
                        {showEllipsisBefore && (
                          <span className="px-2 text-gray-500">...</span>
                        )}
                        <button
                          onClick={() => setCurrentPage(page)}
                          className={`px-4 py-2 rounded-lg font-semibold transition-colors ${
                            currentPage === page
                              ? "bg-cinema-accent text-white"
                              : "bg-gray-200 text-gray-700 hover:bg-gray-300 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600"
                          }`}
                        >
                          {page}
                        </button>
                      </React.Fragment>
                    );
                  })}
              </div>

              <button
                onClick={() =>
                  setCurrentPage((prev) => Math.min(prev + 1, totalPages))
                }
                disabled={currentPage === totalPages}
                className={`px-4 py-2 rounded-lg font-semibold transition-colors ${
                  currentPage === totalPages
                    ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                    : "bg-cinema-accent text-white hover:bg-orange-600"
                }`}
              >
                Sau
                <i className="fas fa-chevron-right ml-2"></i>
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Floating AI Chat button (only on landing page) */}
      {!isMoviesPage && (
        <>
          <button
            onClick={() => setChatOpen(true)}
            className="fixed z-50 bottom-6 right-6 w-14 h-14 rounded-full bg-cinema-accent hover:bg-orange-600 text-white shadow-xl flex items-center justify-center"
            title="Chat AI"
          >
            <i className="fas fa-robot text-xl"></i>
          </button>
          <AIChatBox
            isOpen={chatOpen}
            onClose={() => setChatOpen(false)}
            siteContext={{
              siteName: "CinemaHay",
              ownerName: "CinemaHay",
              hotMovies: (allMovies || []).map((m) => m.title).slice(0, 20),
            }}
          />
        </>
      )}

      {/* Features Section */}
      <section className="py-20 bg-gradient-to-b from-white to-gray-50 dark:from-gray-900 dark:to-gray-800 transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.6 }}
            className="text-center mb-16"
          >
            <div className="inline-block mb-4">
              <span className="text-cinema-accent dark:text-orange-400 text-sm font-bold uppercase tracking-wider">
                Dịch vụ
              </span>
            </div>
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-4 bg-gradient-to-r from-gray-900 via-cinema-primary to-gray-900 dark:from-white dark:via-gray-300 dark:to-white bg-clip-text text-transparent">
              Tại sao chọn CinemaHay?
            </h2>
            <p className="text-lg text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
              Những lý do khiến bạn nên trải nghiệm dịch vụ của chúng tôi
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.8 }}
              className="card-gradient text-center p-8 group hover:border-cinema-accent/30"
            >
              <div className="w-20 h-20 bg-cinema-gradient rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-cinema group-hover:scale-110 transition-transform duration-300">
                <i className="fas fa-ticket-alt text-white text-3xl"></i>
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-3 group-hover:text-cinema-accent transition-colors">
                Đặt vé dễ dàng
              </h3>
              <p className="text-gray-600 leading-relaxed">
                Chỉ với vài cú click, bạn có thể đặt vé xem phim một cách nhanh
                chóng và tiện lợi
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 1.0 }}
              className="card-gradient text-center p-8 group hover:border-cinema-accent/30"
            >
              <div className="w-20 h-20 bg-cinema-gradient rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-cinema group-hover:scale-110 transition-transform duration-300">
                <i className="fas fa-map-marker-alt text-white text-3xl"></i>
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-3 group-hover:text-cinema-accent transition-colors">
                Nhiều địa điểm
              </h3>
              <p className="text-gray-600 leading-relaxed">
                Hệ thống rạp chiếu rộng khắp, giúp bạn dễ dàng tìm được rạp gần
                nhất
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 1.2 }}
              className="card-gradient text-center p-8 group hover:border-cinema-accent/30"
            >
              <div className="w-20 h-20 bg-cinema-gradient rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-cinema group-hover:scale-110 transition-transform duration-300">
                <i className="fas fa-star text-white text-3xl"></i>
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-3 group-hover:text-cinema-accent transition-colors">
                Chất lượng cao
              </h3>
              <p className="text-gray-600 leading-relaxed">
                Trải nghiệm những bộ phim với chất lượng hình ảnh và âm thanh
                tuyệt vời
              </p>
            </motion.div>
          </div>
        </div>
      </section>
    </>
  );
};

export default Home;
