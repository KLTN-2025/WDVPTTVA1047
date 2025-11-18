import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  XMarkIcon,
  PhotoIcon,
  MagnifyingGlassIcon,
  CheckIcon,
} from "@heroicons/react/24/outline";
import { addMovie, uploadImage, getMovieTypes } from "../services/movieService";
import toast from "react-hot-toast";

const AddMovieModal = ({ isOpen, onClose, onSuccess }) => {
  const [formData, setFormData] = useState({
    movieName: "",
    durationMin: "",
    releaseDate: "",
    nation: "",
    manufacturer: "",
    director: "",
    actors: "",
    movieContent: "",
    posterUrl: "",
    trailerUrl: "",
    status: "COMING_SOON",
    typeIds: [],
  });

  const [types, setTypes] = useState([]);
  const [filteredTypes, setFilteredTypes] = useState([]);
  const [typeSearchTerm, setTypeSearchTerm] = useState("");
  const [isTypeDropdownOpen, setIsTypeDropdownOpen] = useState(false);
  const [selectedTypes, setSelectedTypes] = useState([]);
  const [isUploading, setIsUploading] = useState(false);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const fileInputRef = useRef(null);
  const typeDropdownRef = useRef(null);

  // Load movie types on component mount
  useEffect(() => {
    const loadTypes = async () => {
      console.log("Loading movie types in AddMovieModal...");
      const result = await getMovieTypes();
      console.log("AddMovieModal types result:", result);

      if (result.success && result.data) {
        // Đảm bảo data là array
        const typesArray = Array.isArray(result.data) ? result.data : [];
        console.log("AddMovieModal types array:", typesArray);
        setTypes(typesArray);
        setFilteredTypes(typesArray);
      } else {
        console.error("Failed to load movie types:", result.message);
        toast.error(result.message || "Không thể tải danh sách loại phim");
        // Set empty arrays để tránh lỗi
        setTypes([]);
        setFilteredTypes([]);
      }
    };
    loadTypes();
  }, []);

  // Filter types based on search term
  useEffect(() => {
    if (!Array.isArray(types)) {
      setFilteredTypes([]);
      return;
    }

    if (typeSearchTerm.trim() === "") {
      setFilteredTypes(types);
    } else {
      const filtered = types.filter(
        (type) =>
          type &&
          (type.name || type.typeName) &&
          (type.name || type.typeName)
            .toLowerCase()
            .includes(typeSearchTerm.toLowerCase())
      );
      setFilteredTypes(filtered);
    }
  }, [typeSearchTerm, types]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        typeDropdownRef.current &&
        !typeDropdownRef.current.contains(event.target)
      ) {
        setIsTypeDropdownOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    // Clear error when user starts typing
    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: "",
      }));
    }
  };

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith("image/")) {
      toast.error("Vui lòng chọn file ảnh");
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Kích thước file không được vượt quá 5MB");
      return;
    }

    setIsUploading(true);
    try {
      const uploadResult = await uploadImage(file, "movies");
      if (uploadResult.success) {
        setFormData((prev) => ({
          ...prev,
          posterUrl: uploadResult.data.url || uploadResult.data,
        }));
        toast.success("Upload ảnh thành công");
      } else {
        toast.error(uploadResult.message);
      }
    } catch (error) {
      toast.error("Có lỗi xảy ra khi upload ảnh");
    } finally {
      setIsUploading(false);
    }
  };

  const handleTypeToggle = (type) => {
    const typeId = type.typeId || type.id;
    const isSelected = selectedTypes.some((t) => (t.typeId || t.id) === typeId);

    if (isSelected) {
      setSelectedTypes((prev) =>
        prev.filter((t) => (t.typeId || t.id) !== typeId)
      );
    } else {
      setSelectedTypes((prev) => [...prev, type]);
    }
  };

  const handleTypeSearchChange = (e) => {
    setTypeSearchTerm(e.target.value);
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.movieName.trim()) {
      newErrors.movieName = "Tên phim không được để trống";
    }

    if (!formData.durationMin || formData.durationMin <= 0) {
      newErrors.durationMin = "Thời lượng phim phải lớn hơn 0";
    }

    if (!formData.releaseDate) {
      newErrors.releaseDate = "Ngày phát hành không được để trống";
    }

    if (!formData.nation.trim()) {
      newErrors.nation = "Quốc gia không được để trống";
    }

    if (!formData.manufacturer.trim()) {
      newErrors.manufacturer = "Nhà sản xuất không được để trống";
    }

    if (!formData.director.trim()) {
      newErrors.director = "Đạo diễn không được để trống";
    }

    if (!formData.actors.trim()) {
      newErrors.actors = "Diễn viên không được để trống";
    }

    if (!formData.movieContent.trim()) {
      newErrors.movieContent = "Nội dung phim không được để trống";
    }

    if (!formData.posterUrl) {
      newErrors.posterUrl = "Poster phim không được để trống";
    }

    // Không bắt buộc phải chọn thể loại - backend sẽ xử lý
    // if (selectedTypes.length === 0) {
    //   newErrors.typeIds = "Vui lòng chọn ít nhất một loại phim";
    // }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setLoading(true);
    try {
      const movieData = {
        ...formData,
        typeIds: selectedTypes.map((type) => type.typeId || type.id),
        durationMin: parseInt(formData.durationMin),
      };

      const result = await addMovie(movieData);

      if (result.success) {
        toast.success(result.message);
        onSuccess();
        handleClose();
      } else {
        toast.error(result.message);
      }
    } catch (error) {
      toast.error("Có lỗi xảy ra khi thêm phim");
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setFormData({
      movieName: "",
      durationMin: "",
      releaseDate: "",
      nation: "",
      manufacturer: "",
      director: "",
      actors: "",
      movieContent: "",
      posterUrl: "",
      trailerUrl: "",
      status: "COMING_SOON",
      typeIds: [],
    });
    setSelectedTypes([]);
    setTypeSearchTerm("");
    setErrors({});
    onClose();
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50"
        onClick={(e) => e.target === e.currentTarget && handleClose()}
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto"
        >
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-gray-200">
            <h2 className="text-xl font-semibold text-gray-900">
              Thêm phim mới
            </h2>
            <button
              onClick={handleClose}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <XMarkIcon className="h-6 w-6" />
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="p-6 space-y-6">
            {/* Movie Name and Duration */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Tên phim *
                </label>
                <input
                  type="text"
                  name="movieName"
                  value={formData.movieName}
                  onChange={handleInputChange}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white text-gray-900 placeholder-gray-400 ${
                    errors.movieName ? "border-red-500" : "border-gray-300"
                  }`}
                  placeholder="Nhập tên phim"
                />
                {errors.movieName && (
                  <p className="mt-1 text-sm text-red-600">
                    {errors.movieName}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Thời lượng (phút) *
                </label>
                <input
                  type="number"
                  name="durationMin"
                  value={formData.durationMin}
                  onChange={handleInputChange}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white text-gray-900 placeholder-gray-400 ${
                    errors.durationMin ? "border-red-500" : "border-gray-300"
                  }`}
                  placeholder="Nhập thời lượng"
                  min="1"
                />
                {errors.durationMin && (
                  <p className="mt-1 text-sm text-red-600">
                    {errors.durationMin}
                  </p>
                )}
              </div>
            </div>

            {/* Release Date and Nation */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Ngày phát hành *
                </label>
                <input
                  type="date"
                  name="releaseDate"
                  value={formData.releaseDate}
                  onChange={handleInputChange}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white text-gray-900 ${
                    errors.releaseDate ? "border-red-500" : "border-gray-300"
                  }`}
                />
                {errors.releaseDate && (
                  <p className="mt-1 text-sm text-red-600">
                    {errors.releaseDate}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Quốc gia *
                </label>
                <input
                  type="text"
                  name="nation"
                  value={formData.nation}
                  onChange={handleInputChange}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white text-gray-900 placeholder-gray-400 ${
                    errors.nation ? "border-red-500" : "border-gray-300"
                  }`}
                  placeholder="Nhập quốc gia"
                />
                {errors.nation && (
                  <p className="mt-1 text-sm text-red-600">{errors.nation}</p>
                )}
              </div>
            </div>

            {/* Manufacturer and Director */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Nhà sản xuất *
                </label>
                <input
                  type="text"
                  name="manufacturer"
                  value={formData.manufacturer}
                  onChange={handleInputChange}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white text-gray-900 placeholder-gray-400 ${
                    errors.manufacturer ? "border-red-500" : "border-gray-300"
                  }`}
                  placeholder="Nhập nhà sản xuất"
                />
                {errors.manufacturer && (
                  <p className="mt-1 text-sm text-red-600">
                    {errors.manufacturer}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Đạo diễn *
                </label>
                <input
                  type="text"
                  name="director"
                  value={formData.director}
                  onChange={handleInputChange}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white text-gray-900 placeholder-gray-400 ${
                    errors.director ? "border-red-500" : "border-gray-300"
                  }`}
                  placeholder="Nhập đạo diễn"
                />
                {errors.director && (
                  <p className="mt-1 text-sm text-red-600">{errors.director}</p>
                )}
              </div>
            </div>

            {/* Actors */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Diễn viên *
              </label>
              <input
                type="text"
                name="actors"
                value={formData.actors}
                onChange={handleInputChange}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white text-gray-900 placeholder-gray-400 ${
                  errors.actors ? "border-red-500" : "border-gray-300"
                }`}
                placeholder="Nhập danh sách diễn viên (phân cách bằng dấu phẩy)"
              />
              {errors.actors && (
                <p className="mt-1 text-sm text-red-600">{errors.actors}</p>
              )}
            </div>

            {/* Movie Content */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Nội dung phim *
              </label>
              <textarea
                name="movieContent"
                value={formData.movieContent}
                onChange={handleInputChange}
                rows={4}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white text-gray-900 placeholder-gray-400 ${
                  errors.movieContent ? "border-red-500" : "border-gray-300"
                }`}
                placeholder="Nhập nội dung phim"
              />
              {errors.movieContent && (
                <p className="mt-1 text-sm text-red-600">
                  {errors.movieContent}
                </p>
              )}
            </div>

            {/* Trailer URL */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Link trailer
              </label>
              <input
                type="url"
                name="trailerUrl"
                value={formData.trailerUrl}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white text-gray-900 placeholder-gray-400"
                placeholder="Nhập link trailer (YouTube, Vimeo, ...)"
              />
            </div>

            {/* Poster Upload */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Poster phim *
              </label>
              <div className="flex items-center space-x-4">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isUploading}
                  className="flex items-center space-x-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50 bg-white text-gray-900"
                >
                  <PhotoIcon className="h-5 w-5 text-gray-700" />
                  <span className="text-gray-900">{isUploading ? "Đang upload..." : "Chọn ảnh"}</span>
                </button>
                {formData.posterUrl && (
                  <span className="text-sm text-green-600">✓ Đã upload</span>
                )}
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
              />
              {errors.posterUrl && (
                <p className="mt-1 text-sm text-red-600">{errors.posterUrl}</p>
              )}
            </div>

            {/* Status */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Trạng thái
              </label>
              <select
                name="status"
                value={formData.status}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white text-gray-900"
              >
                <option value="COMING_SOON" className="text-gray-900">Sắp chiếu</option>
                <option value="NOW_SHOWING" className="text-gray-900">Đang chiếu</option>
                <option value="ARCHIVED" className="text-gray-900">Đã lưu trữ</option>
              </select>
            </div>

            {/* Type Selection */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Loại phim *
              </label>
              <div className="relative" ref={typeDropdownRef}>
                <div
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg cursor-pointer hover:border-gray-400 transition-colors bg-white"
                  onClick={() => setIsTypeDropdownOpen(!isTypeDropdownOpen)}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={
                        selectedTypes.length === 0
                          ? "text-gray-500"
                          : "text-gray-900"
                      }
                    >
                      {selectedTypes.length === 0
                        ? "Chọn loại phim"
                        : selectedTypes
                            .map((type) => type.name || type.typeName)
                            .join(", ")}
                    </span>
                    <MagnifyingGlassIcon className="h-4 w-4 text-gray-400" />
                  </div>
                </div>

                {isTypeDropdownOpen && (
                  <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-60 overflow-y-auto">
                    {/* Search input */}
                    <div className="p-2 border-b border-gray-200">
                      <div className="relative">
                        <MagnifyingGlassIcon className="absolute left-2 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                        <input
                          type="text"
                          value={typeSearchTerm}
                          onChange={handleTypeSearchChange}
                          className="w-full pl-8 pr-3 py-1 text-sm border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white text-gray-900 placeholder-gray-400"
                          placeholder="Tìm kiếm loại phim..."
                          onClick={(e) => e.stopPropagation()}
                        />
                      </div>
                    </div>

                    {/* Type list */}
                    <div className="py-1">
                      {!filteredTypes || filteredTypes.length === 0 ? (
                        <div className="px-3 py-2 text-sm text-gray-500">
                          Không tìm thấy loại phim nào
                        </div>
                      ) : (
                        filteredTypes.map((type) => {
                          const typeId = type.typeId || type.id;
                          const isSelected = selectedTypes.some(
                            (t) => (t.typeId || t.id) === typeId
                          );
                          return (
                            <div
                              key={typeId}
                              onClick={() => handleTypeToggle(type)}
                              className="flex items-center px-3 py-2 hover:bg-gray-100 cursor-pointer transition-colors"
                            >
                              <div
                                className={`w-4 h-4 border border-gray-300 rounded mr-3 flex items-center justify-center ${
                                  isSelected
                                    ? "bg-blue-600 border-blue-600"
                                    : ""
                                }`}
                              >
                                {isSelected && (
                                  <CheckIcon className="h-3 w-3 text-white" />
                                )}
                              </div>
                              <span className="text-sm text-gray-900">
                                {type.name || type.typeName}
                              </span>
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>
                )}
              </div>
              {errors.typeIds && (
                <p className="mt-1 text-sm text-red-600">{errors.typeIds}</p>
              )}
            </div>

            {/* Action Buttons */}
            <div className="flex justify-end space-x-4 pt-6 border-t border-gray-200">
              <button
                type="button"
                onClick={handleClose}
                className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
              >
                Hủy
              </button>
              <button
                type="submit"
                disabled={loading}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? "Đang thêm..." : "Thêm phim"}
              </button>
            </div>
          </form>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default AddMovieModal;
