import React, { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { getUserProfile, updateUserProfile } from "../../services/userService";
import { getCurrentUser, changePassword } from "../../services/authService";
import { uploadImage } from "../../services/movieService";
import toast from "react-hot-toast";

const Profile = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({
    fullName: "",
    phone: "",
    address: "",
    profileImage: "",
  });
  const [saving, setSaving] = useState(false);
  const [avatarPreview, setAvatarPreview] = useState(null);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const fileInputRef = useRef(null);

  // Change password states
  const [showChangePassword, setShowChangePassword] = useState(false);
  const [passwordData, setPasswordData] = useState({
    oldPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [passwordErrors, setPasswordErrors] = useState({});
  const [showPasswords, setShowPasswords] = useState({
    old: false,
    new: false,
    confirm: false,
  });
  const [changingPassword, setChangingPassword] = useState(false);

  useEffect(() => {
    loadUserProfile();
  }, []);

  const loadUserProfile = async () => {
    try {
      setLoading(true);
      const result = await getUserProfile();
      if (result.success && result.data) {
        setUser(result.data);
        setFormData({
          fullName: result.data.fullName || "",
          phone: result.data.phone || "",
          address: result.data.address || "",
          profileImage: result.data.profileImage || "",
        });
        setAvatarPreview(result.data.profileImage || null);
      } else {
        toast.error(result.message || "Không thể tải thông tin người dùng");
      }
    } catch (error) {
      console.error("Error loading profile:", error);
      toast.error("Có lỗi xảy ra khi tải thông tin");
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      const result = await updateUserProfile(formData);
      if (result.success) {
        toast.success("Cập nhật thông tin thành công!");
        setUser(result.data);
        setAvatarPreview(result.data.profileImage || null);
        setEditing(false);
      } else {
        toast.error(result.message || "Cập nhật thông tin thất bại");
      }
    } catch (error) {
      console.error("Error updating profile:", error);
      toast.error("Có lỗi xảy ra khi cập nhật");
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    if (user) {
      setFormData({
        fullName: user.fullName || "",
        phone: user.phone || "",
        address: user.address || "",
        profileImage: user.profileImage || "",
      });
      setAvatarPreview(user.profileImage || null);
    }
    setEditing(false);
  };

  const handleAvatarClick = () => {
    if (editing && fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const handleAvatarChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith("image/")) {
      toast.error("Vui lòng chọn file ảnh");
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Kích thước ảnh không được vượt quá 5MB");
      return;
    }

    try {
      setUploadingAvatar(true);

      // Create preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatarPreview(reader.result);
      };
      reader.readAsDataURL(file);

      // Upload to Cloudinary
      const uploadResult = await uploadImage(file, "avatars");

      if (uploadResult.success) {
        setFormData((prev) => ({
          ...prev,
          profileImage: uploadResult.data,
        }));
        toast.success("Upload avatar thành công!");
      } else {
        toast.error(uploadResult.message || "Upload avatar thất bại");
        setAvatarPreview(user?.profileImage || null);
      }
    } catch (error) {
      console.error("Error uploading avatar:", error);
      toast.error("Có lỗi xảy ra khi upload avatar");
      setAvatarPreview(user?.profileImage || null);
    } finally {
      setUploadingAvatar(false);
    }
  };

  // Change password handlers
  const handlePasswordInputChange = (e) => {
    const { name, value } = e.target;
    setPasswordData((prev) => ({
      ...prev,
      [name]: value,
    }));

    // Clear error when user starts typing
    if (passwordErrors[name]) {
      setPasswordErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
  };

  const validatePasswordForm = () => {
    const newErrors = {};

    if (!passwordData.oldPassword.trim()) {
      newErrors.oldPassword = "Mật khẩu cũ không được để trống";
    }

    if (!passwordData.newPassword.trim()) {
      newErrors.newPassword = "Mật khẩu mới không được để trống";
    } else if (passwordData.newPassword.length < 8) {
      newErrors.newPassword = "Mật khẩu phải có ít nhất 8 ký tự";
    } else {
      // Check password strength: at least 1 lowercase, 1 uppercase, 1 number, 1 special char
      const passwordRegex =
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/;
      if (!passwordRegex.test(passwordData.newPassword)) {
        newErrors.newPassword =
          "Mật khẩu phải có ít nhất 1 chữ thường, 1 chữ hoa, 1 số và 1 ký tự đặc biệt";
      }
    }

    if (!passwordData.confirmPassword.trim()) {
      newErrors.confirmPassword = "Xác nhận mật khẩu không được để trống";
    } else if (passwordData.newPassword !== passwordData.confirmPassword) {
      newErrors.confirmPassword = "Mật khẩu xác nhận không khớp";
    }

    setPasswordErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChangePassword = async () => {
    if (!validatePasswordForm()) {
      return;
    }

    setChangingPassword(true);
    try {
      const result = await changePassword(
        passwordData.oldPassword,
        passwordData.newPassword,
        passwordData.confirmPassword
      );

      if (result.success) {
        toast.success(result.message || "Đổi mật khẩu thành công!");
        // Reset form
        setPasswordData({
          oldPassword: "",
          newPassword: "",
          confirmPassword: "",
        });
        setPasswordErrors({});
        setShowChangePassword(false);
      } else {
        // Handle validation errors from backend
        if (result.data && typeof result.data === "object") {
          // Backend returned field-specific validation errors
          const backendErrors = {};
          if (result.data.oldPassword) {
            backendErrors.oldPassword = result.data.oldPassword;
          }
          if (result.data.newPassword) {
            backendErrors.newPassword = result.data.newPassword;
          }
          if (result.data.confirmPassword) {
            backendErrors.confirmPassword = result.data.confirmPassword;
          }
          if (Object.keys(backendErrors).length > 0) {
            setPasswordErrors(backendErrors);
          } else {
            toast.error(result.message || "Đổi mật khẩu thất bại");
          }
        } else {
          // General error message
          const errorMsg = result.message || "Đổi mật khẩu thất bại";

          // Map common backend error messages to specific fields
          if (
            errorMsg.includes("Old password is incorrect") ||
            errorMsg.includes("Mật khẩu cũ không đúng")
          ) {
            setPasswordErrors({ oldPassword: "Mật khẩu cũ không đúng" });
          } else if (errorMsg.includes("New password must be different")) {
            setPasswordErrors({
              newPassword: "Mật khẩu mới phải khác mật khẩu cũ",
            });
          } else if (
            errorMsg.includes("confirm password") ||
            errorMsg.includes("không khớp")
          ) {
            setPasswordErrors({
              confirmPassword: "Mật khẩu xác nhận không khớp",
            });
          } else {
            toast.error(errorMsg);
          }
        }
      }
    } catch (error) {
      console.error("Error changing password:", error);
      toast.error("Có lỗi xảy ra khi đổi mật khẩu");
    } finally {
      setChangingPassword(false);
    }
  };

  const handleCancelChangePassword = () => {
    setPasswordData({
      oldPassword: "",
      newPassword: "",
      confirmPassword: "",
    });
    setPasswordErrors({});
    setShowChangePassword(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="spinner mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">
            Đang tải thông tin...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden"
        >
          {/* Header */}
          <div className="bg-gradient-to-r from-cinema-primary to-cinema-accent px-6 py-8">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold text-white">Hồ sơ cá nhân</h1>
                <p className="text-white/80 mt-1">
                  Quản lý thông tin tài khoản của bạn
                </p>
              </div>
              {!editing && (
                <button
                  onClick={() => setEditing(true)}
                  className="bg-white text-cinema-accent px-6 py-2 rounded-lg font-semibold hover:bg-gray-100 transition-colors"
                >
                  <i className="fas fa-edit mr-2"></i>
                  Chỉnh sửa
                </button>
              )}
            </div>
          </div>

          {/* Content */}
          <div className="p-6 space-y-6">
            {/* Profile Image */}
            <div className="flex items-center space-x-6">
              <div className="relative">
                <div
                  onClick={handleAvatarClick}
                  className={`w-24 h-24 rounded-full overflow-hidden flex items-center justify-center text-white text-3xl font-bold ${
                    editing
                      ? "cursor-pointer hover:opacity-80 transition-opacity ring-2 ring-cinema-accent ring-offset-2 ring-offset-gray-100 dark:ring-offset-gray-800"
                      : ""
                  }`}
                  style={{
                    background: avatarPreview
                      ? `url(${avatarPreview}) center/cover`
                      : "linear-gradient(to right, var(--cinema-primary), var(--cinema-accent))",
                  }}
                >
                  {!avatarPreview &&
                    (user?.fullName?.charAt(0)?.toUpperCase() || "U")}
                </div>
                {editing && (
                  <>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleAvatarChange}
                      className="hidden"
                    />
                    {uploadingAvatar && (
                      <div className="absolute inset-0 bg-black/50 rounded-full flex items-center justify-center">
                        <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-white"></div>
                      </div>
                    )}
                    <div className="absolute -bottom-2 -right-2 bg-cinema-accent text-white rounded-full p-2 shadow-lg">
                      <i className="fas fa-camera text-sm"></i>
                    </div>
                  </>
                )}
              </div>
              <div>
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                  {user?.fullName || "Chưa có tên"}
                </h2>
                <p className="text-gray-600 dark:text-gray-400">
                  {user?.email}
                </p>
                {editing && (
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                    <i className="fas fa-info-circle mr-1"></i>
                    Click vào avatar để đổi ảnh đại diện
                  </p>
                )}
              </div>
            </div>

            {/* Form */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Họ và tên <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="fullName"
                  value={formData.fullName}
                  onChange={handleInputChange}
                  disabled={!editing}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-cinema-accent focus:border-transparent dark:bg-gray-700 dark:text-white disabled:bg-gray-100 dark:disabled:bg-gray-700 disabled:cursor-not-allowed"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Số điện thoại
                </label>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleInputChange}
                  disabled={!editing}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-cinema-accent focus:border-transparent dark:bg-gray-700 dark:text-white disabled:bg-gray-100 dark:disabled:bg-gray-700 disabled:cursor-not-allowed"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Địa chỉ
                </label>
                <textarea
                  name="address"
                  value={formData.address}
                  onChange={handleInputChange}
                  disabled={!editing}
                  rows={3}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-cinema-accent focus:border-transparent dark:bg-gray-700 dark:text-white disabled:bg-gray-100 dark:disabled:bg-gray-700 disabled:cursor-not-allowed"
                />
              </div>
            </div>

            {/* Action Buttons */}
            {editing && (
              <div className="flex justify-end space-x-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                <button
                  onClick={handleCancel}
                  disabled={saving}
                  className="px-6 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors disabled:opacity-50"
                >
                  Hủy
                </button>
                <button
                  onClick={handleSave}
                  disabled={saving}
                  className="px-6 py-2 bg-cinema-accent text-white rounded-lg hover:bg-orange-600 transition-colors disabled:opacity-50"
                >
                  {saving ? "Đang lưu..." : "Lưu thay đổi"}
                </button>
              </div>
            )}
          </div>
        </motion.div>

        {/* Change Password Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mt-6 bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden"
        >
          <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                  Đổi mật khẩu
                </h2>
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                  Thay đổi mật khẩu tài khoản của bạn
                </p>
              </div>
              {!showChangePassword && (
                <button
                  onClick={() => setShowChangePassword(true)}
                  className="px-4 py-2 bg-cinema-accent text-white rounded-lg hover:bg-orange-600 transition-colors text-sm font-semibold"
                >
                  <i className="fas fa-lock mr-2"></i>
                  Đổi mật khẩu
                </button>
              )}
            </div>
          </div>

          {showChangePassword && (
            <div className="p-6 space-y-4">
              {/* Old Password */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Mật khẩu hiện tại <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <input
                    type={showPasswords.old ? "text" : "password"}
                    name="oldPassword"
                    value={passwordData.oldPassword}
                    onChange={handlePasswordInputChange}
                    className={`w-full px-4 py-2 pr-10 border rounded-lg focus:ring-2 focus:ring-cinema-accent focus:border-transparent dark:bg-gray-700 dark:text-white ${
                      passwordErrors.oldPassword
                        ? "border-red-500"
                        : "border-gray-300 dark:border-gray-600"
                    }`}
                    placeholder="Nhập mật khẩu hiện tại"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setShowPasswords((prev) => ({ ...prev, old: !prev.old }))
                    }
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600"
                  >
                    <i
                      className={`fas ${
                        showPasswords.old ? "fa-eye-slash" : "fa-eye"
                      }`}
                    ></i>
                  </button>
                </div>
                {passwordErrors.oldPassword && (
                  <p className="mt-1 text-sm text-red-500">
                    {passwordErrors.oldPassword}
                  </p>
                )}
              </div>

              {/* New Password */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Mật khẩu mới <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <input
                    type={showPasswords.new ? "text" : "password"}
                    name="newPassword"
                    value={passwordData.newPassword}
                    onChange={handlePasswordInputChange}
                    className={`w-full px-4 py-2 pr-10 border rounded-lg focus:ring-2 focus:ring-cinema-accent focus:border-transparent dark:bg-gray-700 dark:text-white ${
                      passwordErrors.newPassword
                        ? "border-red-500"
                        : "border-gray-300 dark:border-gray-600"
                    }`}
                    placeholder="Nhập mật khẩu mới"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setShowPasswords((prev) => ({ ...prev, new: !prev.new }))
                    }
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600"
                  >
                    <i
                      className={`fas ${
                        showPasswords.new ? "fa-eye-slash" : "fa-eye"
                      }`}
                    ></i>
                  </button>
                </div>
                {passwordErrors.newPassword && (
                  <p className="mt-1 text-sm text-red-500">
                    {passwordErrors.newPassword}
                  </p>
                )}
                <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                  Mật khẩu phải có ít nhất 8 ký tự, bao gồm chữ thường, chữ hoa,
                  số và ký tự đặc biệt
                </p>
              </div>

              {/* Confirm Password */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Xác nhận mật khẩu mới <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <input
                    type={showPasswords.confirm ? "text" : "password"}
                    name="confirmPassword"
                    value={passwordData.confirmPassword}
                    onChange={handlePasswordInputChange}
                    className={`w-full px-4 py-2 pr-10 border rounded-lg focus:ring-2 focus:ring-cinema-accent focus:border-transparent dark:bg-gray-700 dark:text-white ${
                      passwordErrors.confirmPassword
                        ? "border-red-500"
                        : "border-gray-300 dark:border-gray-600"
                    }`}
                    placeholder="Nhập lại mật khẩu mới"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setShowPasswords((prev) => ({
                        ...prev,
                        confirm: !prev.confirm,
                      }))
                    }
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600"
                  >
                    <i
                      className={`fas ${
                        showPasswords.confirm ? "fa-eye-slash" : "fa-eye"
                      }`}
                    ></i>
                  </button>
                </div>
                {passwordErrors.confirmPassword && (
                  <p className="mt-1 text-sm text-red-500">
                    {passwordErrors.confirmPassword}
                  </p>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex justify-end space-x-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                <button
                  onClick={handleCancelChangePassword}
                  disabled={changingPassword}
                  className="px-6 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors disabled:opacity-50"
                >
                  Hủy
                </button>
                <button
                  onClick={handleChangePassword}
                  disabled={changingPassword}
                  className="px-6 py-2 bg-cinema-accent text-white rounded-lg hover:bg-orange-600 transition-colors disabled:opacity-50"
                >
                  {changingPassword ? (
                    <span className="flex items-center">
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      Đang đổi...
                    </span>
                  ) : (
                    "Đổi mật khẩu"
                  )}
                </button>
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
};

export default Profile;
