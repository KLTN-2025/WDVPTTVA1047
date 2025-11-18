import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { getCurrentUser } from "../../services/authService";
import LoginForm from "./LoginForm";
import RegisterForm from "./RegisterForm";
import OTPForm from "./OTPForm";
import ForgotPasswordForm from "./ForgotPasswordForm";
import ResetPasswordOTPForm from "./ResetPasswordOTPForm";

const Authentication = () => {
  const [currentStep, setCurrentStep] = useState("login"); // login, register, otp, forgot-password, reset-password-otp
  const [userData, setUserData] = useState({});
  const navigate = useNavigate();

  const handleStepChange = (step, data = {}) => {
    setCurrentStep(step);
    if (data) {
      setUserData((prev) => ({ ...prev, ...data }));
    }
  };

  const handleLoginSuccess = async (data) => {
    console.log("Login successful:", data);

    try {
      // Gọi API /me để lấy thông tin user và role
      const userResponse = await getCurrentUser();

      if (userResponse.success && userResponse.data) {
        const { role } = userResponse.data;

        // Redirect theo role
        if (role === "ADMIN") {
          navigate("/admin");
        } else {
          navigate("/");
        }
      } else {
        // Nếu không lấy được thông tin user, redirect về trang chủ
        navigate("/");
      }
    } catch (error) {
      console.error("Error getting user info:", error);
      // Nếu có lỗi, vẫn redirect về trang chủ
      navigate("/");
    }
  };

  const handleRegisterSuccess = (data) => {
    console.log("Register successful:", data);
    // Update userData with email and switch to OTP verification
    setUserData((prev) => ({ ...prev, ...data }));
    setCurrentStep("otp");
  };

  const handleOTPSuccess = (data) => {
    console.log("OTP verification successful:", data);
    // TODO: Handle OTP success - redirect to login or dashboard
    // For now, switch back to login
    setCurrentStep("login");
  };

  const handleBackToRegister = () => {
    setCurrentStep("register");
  };

  const handleForgotPasswordClick = () => {
    setCurrentStep("forgot-password");
  };

  const handleForgotPasswordOTPSent = (data) => {
    // data contains email and newPassword
    setUserData(data);
    setCurrentStep("reset-password-otp");
  };

  const handleResetPasswordSuccess = () => {
    // After successful password reset, go back to login
    // Toast message is already shown in ResetPasswordOTPForm
    setCurrentStep("login");
    setUserData({});
  };

  const renderCurrentStep = () => {
    switch (currentStep) {
      case "login":
        return (
          <LoginForm
            onSwitchToRegister={() => handleStepChange("register")}
            onSwitchToForgotPassword={handleForgotPasswordClick}
            onLoginSuccess={handleLoginSuccess}
          />
        );
      case "register":
        return (
          <RegisterForm
            onSwitchToLogin={() => handleStepChange("login")}
            onRegisterSuccess={handleRegisterSuccess}
          />
        );
      case "otp":
        return (
          <OTPForm
            email={userData.email}
            onVerifySuccess={handleOTPSuccess}
            onBackToRegister={handleBackToRegister}
          />
        );
      case "forgot-password":
        return (
          <ForgotPasswordForm
            onOTPSent={handleForgotPasswordOTPSent}
            onBackToLogin={() => handleStepChange("login")}
          />
        );
      case "reset-password-otp":
        return (
          <ResetPasswordOTPForm
            email={userData.email}
            newPassword={userData.newPassword}
            onResetSuccess={handleResetPasswordSuccess}
            onBack={() => handleStepChange("forgot-password")}
          />
        );
      default:
        return <LoginForm />;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-cinema-primary via-cinema-secondary to-gray-900 flex items-center justify-center p-4">
      {/* Background Elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-cinema-accent rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-pulse"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-cinema-gold rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-pulse"></div>
      </div>

      {/* Main Content */}
      <div className="relative z-10 w-full max-w-md">
        {/* Logo/Brand */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-cinema-accent rounded-full mb-4">
            <i className="fas fa-film text-2xl text-white"></i>
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">CinemaHay</h1>
          <p className="text-gray-300">Đặt vé xem phim dễ dàng</p>
        </div>

        {/* Auth Form Container */}
        <motion.div
          className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 shadow-2xl border border-white/20"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={currentStep}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
            >
              {renderCurrentStep()}
            </motion.div>
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  );
};

export default Authentication;
