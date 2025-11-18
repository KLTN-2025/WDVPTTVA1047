import axios from "axios";
import { getToken } from "./authService";
import { ADMIN_API, IMAGE_API, HOMEPAGE_API, BASE_URL } from "../API/API";

// Get all movie types
export const getMovieTypes = async () => {
  try {
    const token = getToken();

    if (!token) {
      return {
        success: false,
        message: "Không tìm thấy token xác thực",
        data: null,
      };
    }

    console.log(
      "Getting movie types with token:",
      token ? "Token exists" : "No token"
    );
    console.log("API URL:", ADMIN_API.TYPES);

    const response = await axios.get(ADMIN_API.TYPES, {
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    });

    console.log("Full response:", response);
    console.log("Response data:", response.data);
    console.log("Response data.data:", response.data.data);

    // Handle different response structures
    let typesData = null;
    if (response.data && response.data.data) {
      typesData = response.data.data;
    } else if (response.data && Array.isArray(response.data)) {
      typesData = response.data;
    } else if (response.data) {
      typesData = response.data;
    }

    console.log("Processed types data:", typesData);

    return {
      success: true,
      data: typesData,
      message: response.data.message || "Lấy danh sách loại phim thành công",
    };
  } catch (error) {
    console.error("Get movie types error:", error);
    console.error("Error response:", error.response?.data);
    console.error("Error status:", error.response?.status);
    console.error("Error config:", error.config);

    return {
      success: false,
      message:
        error.response?.data?.message ||
        "Có lỗi xảy ra khi lấy danh sách loại phim",
      data: null,
      status: error.response?.status,
    };
  }
};

// Upload image to cloudinary
export const uploadImage = async (file, folder = "movies") => {
  try {
    const token = getToken();

    if (!token) {
      return {
        success: false,
        message: "Không tìm thấy token xác thực",
        data: null,
      };
    }

    const formData = new FormData();
    formData.append("file", file);

    console.log("Uploading image to:", `${IMAGE_API.UPLOAD}?folder=${folder}`);

    const response = await axios.post(
      `${IMAGE_API.UPLOAD}?folder=${folder}`,
      formData,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
      }
    );
    console.log("Upload result:", response.data.data);
    return {
      success: true,
      data: response.data.data,
      message: response.data.message || "Upload ảnh thành công",
    };
  } catch (error) {
    console.error("Upload image error:", error);
    console.error("Error response:", error.response?.data);

    return {
      success: false,
      message: error.response?.data?.message || "Có lỗi xảy ra khi upload ảnh",
      data: null,
    };
  }
};

// Add new movie
export const addMovie = async (movieData) => {
  try {
    const token = getToken();

    if (!token) {
      return {
        success: false,
        message: "Không tìm thấy token xác thực",
        data: null,
      };
    }

    console.log("Adding movie with data:", movieData);
    console.log("API URL:", `${BASE_URL}/admin/movies`);

    // Prepare data in MovieRequest format
    const requestData = {
      movieName: movieData.movieName?.trim(),
      durationMin: parseInt(movieData.durationMin),
      releaseDate: movieData.releaseDate,
      nation: movieData.nation?.trim() || "",
      manufacturer: movieData.manufacturer?.trim() || "",
      director: movieData.director?.trim(),
      actors: movieData.actors?.trim(),
      movieContent: movieData.movieContent?.trim() || "",
      posterUrl: movieData.posterUrl || "",
      trailerUrl: movieData.trailerUrl?.trim() || "",
      status: movieData.status,
      // Backend sẽ xử lý trường hợp null/empty typeIds
      typeIds:
        Array.isArray(movieData.typeIds) && movieData.typeIds.length > 0
          ? movieData.typeIds.filter((id) => id != null && id !== "")
          : null, // Gửi null thay vì [] để backend xử lý
    };

    console.log("Request data:", requestData);

    const response = await axios.post(`${BASE_URL}/admin/movies`, requestData, {
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    });

    return {
      success: true,
      data: response.data.data || response.data,
      message: response.data.message || "Thêm phim thành công",
    };
  } catch (error) {
    console.error("Add movie error:", error);
    console.error("Error response:", error.response?.data);
    console.error("Error status:", error.response?.status);

    return {
      success: false,
      message: error.response?.data?.message || "Có lỗi xảy ra khi thêm phim",
      data: null,
    };
  }
};

// Get all movies
export const getAllMovies = async () => {
  try {
    const token = getToken();

    if (!token) {
      return {
        success: false,
        message: "Không tìm thấy token xác thực",
        data: null,
      };
    }

    const response = await axios.get(ADMIN_API.MOVIES, {
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    });
    console.log("Response data:", response.data.data);
    return {
      success: true,
      data: response.data.data,
      message: response.data.message || "Lấy danh sách phim thành công",
    };
  } catch (error) {
    console.error("Get all movies error:", error);

    return {
      success: false,
      message:
        error.response?.data?.message || "Có lỗi xảy ra khi lấy danh sách phim",
      data: null,
    };
  }
};

// Get now showing movies for homepage (no token required)
export const getNowShowingMovies = async () => {
  try {
    console.log("Getting now showing movies from:", HOMEPAGE_API.NOW_SHOWING);

    const response = await axios.get(HOMEPAGE_API.NOW_SHOWING, {
      headers: {
        "Content-Type": "application/json",
      },
    });

    console.log("Now showing movies response:", response.data.data);

    return {
      success: true,
      data: response.data.data || response.data,
      message:
        response.data.message || "Lấy danh sách phim đang chiếu thành công",
    };
  } catch (error) {
    console.error("Get now showing movies error:", error);
    console.error("Error response:", error.response?.data);
    console.error("Error status:", error.response?.status);

    return {
      success: false,
      message:
        error.response?.data?.message ||
        "Có lỗi xảy ra khi lấy danh sách phim đang chiếu",
      data: null,
    };
  }
};

// Public: Get all movie types
export const getPublicMovieTypes = async () => {
  try {
    const response = await axios.get(HOMEPAGE_API.TYPES, {
      headers: {
        "Content-Type": "application/json",
      },
    });
    return {
      success: true,
      data: response.data.data || [],
      message: response.data.message || "Lấy danh sách thể loại thành công",
    };
  } catch (error) {
    console.error("Get public movie types error:", error);
    return {
      success: false,
      message:
        error.response?.data?.message ||
        "Có lỗi xảy ra khi lấy danh sách thể loại",
      data: null,
    };
  }
};

// Public: Search and filter movies by keyword and types
export const searchFilterMovies = async ({ keyword, types }) => {
  try {
    const params = new URLSearchParams();
    if (keyword && keyword.trim()) params.append("keyword", keyword.trim());
    if (Array.isArray(types) && types.length > 0) {
      params.append("types", types.join(","));
    }
    const url = `${HOMEPAGE_API.SEARCH_FILTER}?${params.toString()}`;
    const response = await axios.get(url, {
      headers: {
        "Content-Type": "application/json",
      },
    });
    return {
      success: true,
      data: response.data.data || [],
      message: response.data.message || "Tìm kiếm/lọc phim thành công",
    };
  } catch (error) {
    console.error("Search/filter movies error:", error);
    return {
      success: false,
      message:
        error.response?.data?.message ||
        "Có lỗi xảy ra khi tìm kiếm/lọc phim",
      data: null,
    };
  }
};

// Get movie detail by ID (no token required)
export const getMovieDetail = async (movieId) => {
  try {
    console.log("Getting movie detail for ID:", movieId);
    const url = `http://localhost:8080/api/movie-detail/movies/${movieId}`;

    const response = await axios.get(url, {
      headers: {
        "Content-Type": "application/json",
      },
    });

    console.log("Movie detail response:", response.data);

    return {
      success: true,
      data: response.data.data,
      message: response.data.message || "Lấy chi tiết phim thành công",
    };
  } catch (error) {
    console.error("Get movie detail error:", error);
    console.error("Error response:", error.response?.data);
    console.error("Error status:", error.response?.status);

    return {
      success: false,
      message:
        error.response?.data?.message || "Có lỗi xảy ra khi lấy chi tiết phim",
      data: null,
    };
  }
};

// Update movie
export const updateMovie = async (movieId, movieData) => {
  try {
    const token = getToken();

    if (!token) {
      return {
        success: false,
        message: "Không tìm thấy token xác thực",
        data: null,
      };
    }

    console.log("Updating movie with ID:", movieId);
    console.log("Update data:", movieData);
    console.log("API URL:", `${BASE_URL}/admin/movies/${movieId}`);

    // Prepare data in MovieRequest format
    const requestData = {
      movieName: movieData.movieName?.trim(),
      durationMin: parseInt(movieData.durationMin),
      releaseDate: movieData.releaseDate,
      nation: movieData.nation?.trim() || "",
      manufacturer: movieData.manufacturer?.trim() || "",
      director: movieData.director?.trim(),
      actors: movieData.actors?.trim(),
      movieContent: movieData.movieContent?.trim() || "",
      posterUrl: movieData.posterUrl || "",
      trailerUrl: movieData.trailerUrl?.trim() || "",
      status: movieData.status,
      // Backend sẽ xử lý trường hợp null/empty typeIds
      typeIds:
        Array.isArray(movieData.typeIds) && movieData.typeIds.length > 0
          ? movieData.typeIds.filter((id) => id != null && id !== "")
          : null, // Gửi null thay vì [] để backend xử lý
    };

    console.log("Request data:", requestData);

    const response = await axios.put(
      `${BASE_URL}/admin/movies/${movieId}`,
      requestData,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      }
    );

    console.log("Update response:", response.data);

    return {
      success: true,
      data: response.data.data || response.data,
      message: response.data.message || "Cập nhật phim thành công",
    };
  } catch (error) {
    console.error("Update movie error:", error);
    console.error("Error response:", error.response?.data);
    console.error("Error status:", error.response?.status);

    return {
      success: false,
      message:
        error.response?.data?.message || "Có lỗi xảy ra khi cập nhật phim",
      data: null,
    };
  }
};

// Delete movie
export const deleteMovie = async (movieId) => {
  try {
    const token = getToken();

    if (!token) {
      return {
        success: false,
        message: "Không tìm thấy token xác thực",
        data: null,
      };
    }

    console.log("Deleting movie with ID:", movieId);
    console.log("API URL:", `${BASE_URL}/admin/movies/${movieId}`);

    const response = await axios.delete(`${BASE_URL}/admin/movies/${movieId}`, {
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    });

    console.log("Delete response:", response.data);

    return {
      success: true,
      data: response.data.data,
      message: response.data.message || "Xóa phim thành công",
    };
  } catch (error) {
    console.error("Delete movie error:", error);
    console.error("Error response:", error.response?.data);
    console.error("Error status:", error.response?.status);

    return {
      success: false,
      message: error.response?.data?.message || "Có lỗi xảy ra khi xóa phim",
      data: null,
    };
  }
};

// Search movies by name
export const searchMoviesByName = async (movieName) => {
  try {
    const token = getToken();

    if (!token) {
      return {
        success: false,
        message: "Không tìm thấy token xác thực",
        data: null,
      };
    }

    console.log("Searching movies by name:", movieName);
    console.log(
      "API URL:",
      `${BASE_URL}/admin/movies/getMovies/${encodeURIComponent(movieName)}`
    );

    const response = await axios.get(
      `${BASE_URL}/admin/movies/getMovies/${encodeURIComponent(movieName)}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      }
    );

    console.log("Search response:", response.data);

    return {
      success: true,
      data: response.data.data || [],
      message: response.data.message || "Tìm kiếm phim thành công",
    };
  } catch (error) {
    console.error("Search movies error:", error);
    console.error("Error response:", error.response?.data);
    console.error("Error status:", error.response?.status);

    // Nếu không tìm thấy phim (404), trả về danh sách rỗng thay vì lỗi
    if (error.response?.status === 404) {
      return {
        success: true,
        data: [],
        message: "Không tìm thấy phim phù hợp",
      };
    }

    return {
      success: false,
      message:
        error.response?.data?.message || "Có lỗi xảy ra khi tìm kiếm phim",
      data: null,
    };
  }
};
