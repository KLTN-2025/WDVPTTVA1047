import React, { useState } from "react";
import toast from "react-hot-toast";
import { resetPassword, forgotPassword } from "../../services/authService";

const ResetPasswordOTPForm = ({
  email,
  newPassword,
  onResetSuccess,
  onBack,
}) => {
  const [otp, setOtp] = useState("");
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);

  const handleOTPChange = (e) => {
    const value = e.target.value.replace(/\D/g, "").slice(0, 6); // Only numbers, max 6 digits
    setOtp(value);
    if (errors.otp) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors.otp;
        return newErrors;
      });
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!otp.trim()) {
      newErrors.otp = "OTP không được để trống";
    } else if (otp.length !== 6) {
      newErrors.otp = "OTP phải có 6 chữ số";
    }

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
      const result = await resetPassword(email, otp, newPassword);

      if (result.success) {
        toast.success(
          result.message || "Đặt lại mật khẩu thành công. Vui lòng đăng nhập."
        );
        // Delay a bit to show the success message before redirecting
        setTimeout(() => {
          onResetSuccess();
        }, 1500);
      } else {
        toast.error(result.message || "OTP không đúng hoặc đã hết hạn");
      }
    } catch (error) {
      toast.error("Có lỗi xảy ra. Vui lòng thử lại.");
    } finally {
      setLoading(false);
    }
  };

  const handleResendOTP = async () => {
    setResendLoading(true);
    try {
      const result = await forgotPassword(email);

      if (result.success) {
        toast.success("OTP đã được gửi lại đến email của bạn");
      } else {
        toast.error(result.message || "Có lỗi xảy ra khi gửi lại OTP");
      }
    } catch (error) {
      toast.error("Có lỗi xảy ra. Vui lòng thử lại.");
    } finally {
      setResendLoading(false);
    }
  };

  return (
    <div className="w-full">
      <div className="text-center mb-6">
        <h2 className="text-2xl font-bold text-white mb-2">Xác nhận OTP</h2>
        <p className="text-gray-300">Nhập mã OTP đã được gửi đến email</p>
        <p className="text-sm text-gray-400 mt-2">{email}</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* OTP Field */}
        <div>
          <label
            htmlFor="otp"
            className="block text-sm font-medium text-gray-200 mb-2"
          >
            Mã OTP
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <i className="fas fa-key text-gray-400"></i>
            </div>
            <input
              type="text"
              id="otp"
              name="otp"
              value={otp}
              onChange={handleOTPChange}
              className={`w-full pl-10 pr-4 py-3 bg-white/10 border rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-cinema-accent focus:border-transparent text-center text-2xl tracking-widest ${
                errors.otp ? "border-red-500" : "border-white/20"
              }`}
              placeholder="000000"
              maxLength={6}
            />
          </div>
          {errors.otp && (
            <p className="mt-1 text-sm text-red-400">{errors.otp}</p>
          )}
          <p className="mt-2 text-xs text-gray-400 text-center">
            Mã OTP có 6 chữ số và có hiệu lực trong 5 phút
          </p>
        </div>

        {/* Resend OTP */}
        <div className="text-center">
          <button
            type="button"
            onClick={handleResendOTP}
            disabled={resendLoading}
            className="text-sm text-cinema-accent hover:text-cinema-gold transition-colors disabled:opacity-50"
          >
            {resendLoading ? "Đang gửi..." : "Gửi lại OTP"}
          </button>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={loading || otp.length !== 6}
          className="w-full bg-cinema-accent hover:bg-orange-600 text-white font-semibold py-3 px-4 rounded-lg transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? (
            <div className="flex items-center justify-center">
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
              Đang xác nhận...
            </div>
          ) : (
            "Xác nhận và đặt lại mật khẩu"
          )}
        </button>
      </form>

      {/* Back Button */}
      <div className="mt-6 text-center">
        <button
          onClick={onBack}
          className="text-sm text-cinema-accent hover:text-cinema-gold transition-colors"
        >
          ← Quay lại
        </button>
      </div>
    </div>
  );
};

export default ResetPasswordOTPForm;
