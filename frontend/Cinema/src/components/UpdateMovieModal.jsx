import React, { useState, useEffect } from "react";
import { XMarkIcon, PhotoIcon } from "@heroicons/react/24/outline";
import {
  updateMovie,
  uploadImage,
  getMovieTypes,
} from "../services/movieService";
import toast from "react-hot-toast";

const UpdateMovieModal = ({ isOpen, onClose, movie, onUpdateSuccess }) => {
  const [formData, setFormData] = useState({
    movieName: "",
    director: "",
    actors: "",
    durationMin: "",
    movieContent: "",
    releaseDate: "",
    status: "COMING_SOON",
    typeIds: [],
    posterUrl: "",
    nation: "",
    manufacturer: "",
    trailerUrl: "",
  });
  const [movieTypes, setMovieTypes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");

  // Load movie types and populate form when modal opens
  useEffect(() => {
    if (isOpen && movie) {
      loadMovieTypes();
      populateForm();
    }
  }, [isOpen, movie]);

  const loadMovieTypes = async () => {
    try {
      console.log("Loading movie types...");
      const result = await getMovieTypes();
      console.log("Movie types result:", result);

      if (result.success) {
        const typesData = result.data || [];
        console.log("Types data:", typesData);

        // Ensure data is an array
        const typesArray = Array.isArray(typesData) ? typesData : [];
        setMovieTypes(typesArray);
        console.log("Set movie types:", typesArray);
      } else {
        console.error("Failed to load movie types:", result.message);
        toast.error(result.message || "Không thể tải danh sách thể loại");
        setMovieTypes([]);
      }
    } catch (error) {
      console.error("Error loading movie types:", error);
      toast.error("Có lỗi xảy ra khi tải danh sách thể loại");
      setMovieTypes([]);
    }
  };

  const populateForm = () => {
    if (movie) {
      console.log("Populating form with movie data:", movie);

      setFormData({
        movieName: movie.movieName || "",
        director: movie.director || "",
        actors: movie.actors || "",
        durationMin: movie.durationMin || "",
        movieContent: movie.movieContent || "",
        releaseDate: movie.releaseDate ? movie.releaseDate.split("T")[0] : "",
        status: movie.status || "COMING_SOON",
        typeIds:
          movie.typeIds || movie.types?.map((t) => t.typeId || t.id) || [],
        posterUrl: movie.posterUrl || "",
        nation: movie.nation || "",
        manufacturer: movie.manufacturer || "",
        trailerUrl: movie.trailerUrl || "",
      });
      setImagePreview(movie.posterUrl || "");

      console.log("Form data populated:", {
        movieName: movie.movieName || "",
        typeIds:
          movie.typeIds || movie.types?.map((t) => t.typeId || t.id) || [],
        status: movie.status || "COMING_SOON",
      });
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleTypeChange = (typeId) => {
    setFormData((prev) => ({
      ...prev,
      typeIds: prev.typeIds.includes(typeId)
        ? prev.typeIds.filter((id) => id !== typeId)
        : [...prev.typeIds, typeId],
    }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);

      // Create preview URL
      const reader = new FileReader();
      reader.onload = (e) => {
        setImagePreview(e.target.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.movieName.trim()) {
      toast.error("Vui lòng nhập tên phim");
      return;
    }

    if (!formData.director.trim()) {
      toast.error("Vui lòng nhập tên đạo diễn");
      return;
    }

    if (!formData.actors.trim()) {
      toast.error("Vui lòng nhập tên diễn viên");
      return;
    }

    if (!formData.durationMin || formData.durationMin <= 0) {
      toast.error("Vui lòng nhập thời lượng phim hợp lệ");
      return;
    }

    if (!formData.releaseDate) {
      toast.error("Vui lòng chọn ngày phát hành");
      return;
    }

    // Không bắt buộc phải chọn thể loại - backend sẽ xử lý
    // if (formData.typeIds.length === 0) {
    //   toast.error("Vui lòng chọn ít nhất một thể loại");
    //   return;
    // }

    setLoading(true);
    try {
      let finalPosterUrl = formData.posterUrl;

      // Upload new image if selected
      if (imageFile) {
        const uploadResult = await uploadImage(imageFile, "movies");
        if (uploadResult.success) {
          finalPosterUrl = uploadResult.data.url;
        } else {
          toast.error("Có lỗi xảy ra khi upload ảnh");
          return;
        }
      }

      // Prepare update data
      const updateData = {
        ...formData,
        posterUrl: finalPosterUrl,
        releaseDate: formData.releaseDate,
        durationMin: parseInt(formData.durationMin),
      };

      console.log("Final update data being sent:", updateData);

      const result = await updateMovie(movie.movieId, updateData);

      if (result.success) {
        toast.success(result.message || "Cập nhật phim thành công");
        onUpdateSuccess();
        onClose();
      } else {
        toast.error(result.message || "Có lỗi xảy ra khi cập nhật phim");
      }
    } catch (error) {
      console.error("Error updating movie:", error);
      toast.error("Có lỗi xảy ra khi cập nhật phim");
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setFormData({
      movieName: "",
      director: "",
      actors: "",
      durationMin: "",
      movieContent: "",
      releaseDate: "",
      status: "COMING_SOON",
      typeIds: [],
      posterUrl: "",
      nation: "",
      manufacturer: "",
      trailerUrl: "",
    });
    setImageFile(null);
    setImagePreview("");
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-xl font-semibold text-gray-900">Cập nhật phim</h2>
          <button
            onClick={handleClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <XMarkIcon className="h-6 w-6" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Left Column */}
            <div className="space-y-4">
              {/* Movie Name */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Tên phim *
                </label>
                <input
                  type="text"
                  name="movieName"
                  value={formData.movieName}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              {/* Director */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Đạo diễn *
                </label>
                <input
                  type="text"
                  name="director"
                  value={formData.director}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              {/* Actors */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Diễn viên *
                </label>
                <input
                  type="text"
                  name="actors"
                  value={formData.actors}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              {/* Duration */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Thời lượng (phút) *
                </label>
                <input
                  type="number"
                  name="durationMin"
                  value={formData.durationMin}
                  onChange={handleInputChange}
                  min="1"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              {/* Release Date */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Ngày phát hành *
                </label>
                <input
                  type="date"
                  name="releaseDate"
                  value={formData.releaseDate}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              {/* Nation */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Quốc gia
                </label>
                <input
                  type="text"
                  name="nation"
                  value={formData.nation}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Nhập quốc gia"
                />
              </div>

              {/* Manufacturer */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Nhà sản xuất
                </label>
                <input
                  type="text"
                  name="manufacturer"
                  value={formData.manufacturer}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Nhập nhà sản xuất"
                />
              </div>

              {/* Status */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Trạng thái
                </label>
                <select
                  name="status"
                  value={formData.status}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="COMING_SOON">Sắp chiếu</option>
                  <option value="NOW_SHOWING">Đang chiếu</option>
                  <option value="ARCHIVED">Đã lưu trữ</option>
                </select>
              </div>
            </div>

            {/* Right Column */}
            <div className="space-y-4">
              {/* Poster Upload */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Poster phim
                </label>
                <div className="space-y-2">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="hidden"
                    id="poster-upload"
                  />
                  <label
                    htmlFor="poster-upload"
                    className="flex items-center justify-center w-full h-32 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:border-gray-400"
                  >
                    {imagePreview ? (
                      <img
                        src={imagePreview}
                        alt="Poster preview"
                        className="h-full w-full object-cover rounded-lg"
                      />
                    ) : (
                      <div className="text-center">
                        <PhotoIcon className="mx-auto h-8 w-8 text-gray-400" />
                        <p className="text-sm text-gray-500">Chọn ảnh poster</p>
                      </div>
                    )}
                  </label>
                </div>
              </div>

              {/* Movie Types */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Thể loại *
                </label>
                <div className="space-y-2 max-h-32 overflow-y-auto border border-gray-300 rounded-md p-2">
                  {movieTypes.length > 0 ? (
                    movieTypes.map((type) => (
                      <label
                        key={type.typeId || type.id}
                        className="flex items-center"
                      >
                        <input
                          type="checkbox"
                          checked={formData.typeIds.includes(
                            type.typeId || type.id
                          )}
                          onChange={() =>
                            handleTypeChange(type.typeId || type.id)
                          }
                          className="mr-2"
                        />
                        <span className="text-sm">
                          {type.typeName || type.name || "Unknown Type"}
                        </span>
                      </label>
                    ))
                  ) : (
                    <div className="text-sm text-gray-500 p-2">
                      Không có thể loại nào được tìm thấy
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Movie Content */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Nội dung phim
            </label>
            <textarea
              name="movieContent"
              value={formData.movieContent}
              onChange={handleInputChange}
              rows={4}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Nhập nội dung phim..."
            />
          </div>

          {/* Trailer URL */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              URL Trailer
            </label>
            <input
              type="url"
              name="trailerUrl"
              value={formData.trailerUrl}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Nhập URL trailer phim"
            />
          </div>

          {/* Action Buttons */}
          <div className="flex justify-end space-x-3 pt-4 border-t">
            <button
              type="button"
              onClick={handleClose}
              className="px-4 py-2 text-gray-700 bg-gray-200 rounded-md hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-500"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
            >
              {loading ? "Đang cập nhật..." : "Cập nhật phim"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default UpdateMovieModal;
