import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { verifyOTP, resendOTP } from '../../services/authService';

const OTPForm = ({ email, onVerifySuccess, onBackToRegister }) => {
  // Validate email prop
  if (!email) {
    console.error('Email is required for OTP verification');
    return (
      <div className="w-full text-center">
        <p className="text-red-400">Lỗi: Email không được cung cấp</p>
        <button
          onClick={onBackToRegister}
          className="mt-4 text-cinema-accent hover:text-cinema-gold font-semibold transition-colors"
        >
          Quay lại đăng ký
        </button>
      </div>
    );
  }
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [loading, setLoading] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const [timeLeft, setTimeLeft] = useState(60); // 1 minute
  const [canResend, setCanResend] = useState(false);

  // Timer countdown
  useEffect(() => {
    if (timeLeft > 0) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timer);
    } else {
      setCanResend(true);
    }
  }, [timeLeft]);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleOtpChange = (index, value) => {
    // Only allow numbers and limit to 1 character
    if (!/^\d*$/.test(value) || value.length > 1) return;

    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    // Auto focus next input
    if (value && index < 5) {
      const nextInput = document.getElementById(`otp-${index + 1}`);
      if (nextInput) nextInput.focus();
    }
  };

  const handleKeyDown = (index, e) => {
    // Handle backspace
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      const prevInput = document.getElementById(`otp-${index - 1}`);
      if (prevInput) prevInput.focus();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (pastedData.length === 6) {
      const newOtp = pastedData.split('');
      setOtp(newOtp);
      // Focus last input
      const lastInput = document.getElementById(`otp-5`);
      if (lastInput) lastInput.focus();
    }
  };

  const validateOTP = () => {
    const otpString = otp.join('');
    if (otpString.length !== 6) {
      toast.error('Vui lòng nhập đầy đủ 6 số OTP');
      return false;
    }
    if (!/^\d{6}$/.test(otpString)) {
      toast.error('OTP chỉ được chứa số');
      return false;
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateOTP()) {
      return;
    }

    setLoading(true);
    try {
      const otpString = otp.join('');
      const result = await verifyOTP(email, otpString);
      
      if (result.success) {
        toast.success(result.message);
        onVerifySuccess(result.data);
      } else {
        toast.error(result.message);
        // Clear OTP on error
        setOtp(['', '', '', '', '', '']);
        const firstInput = document.getElementById('otp-0');
        if (firstInput) firstInput.focus();
      }
    } catch (error) {
      toast.error('Có lỗi xảy ra. Vui lòng thử lại.');
    } finally {
      setLoading(false);
    }
  };

  const handleResendOTP = async () => {
    if (!canResend) return;
    
    setResendLoading(true);
    try {
      const result = await resendOTP(email);
      
      if (result.success) {
        toast.success(result.message || 'Đã gửi lại mã OTP thành công');
        // Reset timer to 1 minute
        setTimeLeft(60);
        setCanResend(false);
        // Clear current OTP input
        setOtp(['', '', '', '', '', '']);
        const firstInput = document.getElementById('otp-0');
        if (firstInput) firstInput.focus();
      } else {
        toast.error(result.message);
      }
    } catch (error) {
      toast.error('Có lỗi xảy ra khi gửi lại OTP');
    } finally {
      setResendLoading(false);
    }
  };

  return (
    <div className="w-full">
      <div className="text-center mb-6">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-cinema-accent rounded-full mb-4">
          <i className="fas fa-shield-alt text-2xl text-white"></i>
        </div>
        <h2 className="text-2xl font-bold text-white mb-2">Xác thực OTP</h2>
        <p className="text-gray-300">
          Chúng tôi đã gửi mã xác thực 6 số đến email
        </p>
        <p className="text-cinema-accent font-semibold">{email}</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* OTP Input Fields */}
        <div className="flex justify-center space-x-3 mb-6">
          {otp.map((digit, index) => (
            <input
              key={index}
              id={`otp-${index}`}
              type="text"
              inputMode="numeric"
              maxLength="1"
              value={digit}
              onChange={(e) => handleOtpChange(index, e.target.value)}
              onKeyDown={(e) => handleKeyDown(index, e)}
              onPaste={handlePaste}
              className="w-12 h-12 text-center text-xl font-bold bg-white/10 border border-white/20 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-cinema-accent focus:border-transparent transition-all"
              autoComplete="off"
            />
          ))}
        </div>

        {/* Timer */}
        <div className="text-center mb-4">
          {!canResend ? (
            <p className="text-gray-300">
              Có thể gửi lại OTP sau: <span className="text-cinema-accent font-bold">{formatTime(timeLeft)}</span>
            </p>
          ) : (
            <p className="text-gray-300">Có thể gửi lại mã OTP</p>
          )}
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={loading || otp.join('').length !== 6}
          className="w-full bg-cinema-accent hover:bg-orange-600 text-white font-semibold py-3 px-4 rounded-lg transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? (
            <div className="flex items-center justify-center">
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
              Đang xác thực...
            </div>
          ) : (
            'Xác thực OTP'
          )}
        </button>
      </form>

      {/* Resend OTP */}
      <div className="mt-6 text-center">
        <p className="text-gray-300 mb-2">
          Không nhận được mã OTP?
        </p>
        <button
          onClick={handleResendOTP}
          disabled={!canResend || resendLoading}
          className="text-cinema-accent hover:text-cinema-gold font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {resendLoading ? (
            <div className="flex items-center justify-center">
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-cinema-accent mr-2"></div>
              Đang gửi...
            </div>
          ) : (
            'Gửi lại mã OTP'
          )}
        </button>
      </div>

      {/* Back to Register */}
      <div className="mt-4 text-center">
        <button
          onClick={onBackToRegister}
          className="text-gray-400 hover:text-white text-sm transition-colors"
        >
          <i className="fas fa-arrow-left mr-1"></i>
          Quay lại đăng ký
        </button>
      </div>
    </div>
  );
};

export default OTPForm;
