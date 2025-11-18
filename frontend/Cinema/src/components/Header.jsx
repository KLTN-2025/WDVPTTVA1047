import React, { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  logoutWithoutRedirect,
  isAuthenticated as checkAuth,
} from "../services/authService";
import { getUserProfile } from "../services/userService";
import { useTheme } from "../contexts/ThemeContext";

const Header = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);
  const [userProfile, setUserProfile] = useState(null);
  const location = useLocation();
  const navigate = useNavigate();
  const { isDark, toggleTheme } = useTheme();

  useEffect(() => {
    // Check authentication status
    const authStatus = checkAuth();
    setIsAuthenticated(authStatus);
    
    // Load user profile if authenticated
    if (authStatus) {
      loadUserProfile();
    }
  }, []);

  // Reload user profile when route changes (to update avatar if changed)
  useEffect(() => {
    if (isAuthenticated && location.pathname === '/profile') {
      loadUserProfile();
    }
  }, [location.pathname, isAuthenticated]);

  const loadUserProfile = async () => {
    try {
      const result = await getUserProfile();
      if (result.success && result.data) {
        setUserProfile(result.data);
      }
    } catch (error) {
      console.error('Error loading user profile:', error);
    }
  };

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (isProfileDropdownOpen && !event.target.closest(".profile-dropdown")) {
        setIsProfileDropdownOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isProfileDropdownOpen]);

  const handleLogout = () => {
    logoutWithoutRedirect();
    // Reset states after logout
    setIsAuthenticated(false);
    setIsProfileDropdownOpen(false);
    setIsMenuOpen(false);
    
    // Redirect to home page if currently on profile or bookings page
    if (location.pathname === '/profile' || location.pathname === '/bookings') {
      navigate('/');
    }
  };

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  const toggleProfileDropdown = () => {
    setIsProfileDropdownOpen(!isProfileDropdownOpen);
  };

  const isActiveRoute = (path) => {
    return location.pathname === path;
  };

  return (
    <header className="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <div className="flex items-center">
            <Link to="/" className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-cinema-accent rounded-full flex items-center justify-center">
                <i className="fas fa-film text-white text-sm"></i>
              </div>
              <span className="text-xl font-bold text-gray-900 dark:text-white">
                CinemaHay
              </span>
            </Link>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex space-x-8">
            <Link
              to="/"
              className={`font-medium transition-colors ${
                isActiveRoute("/")
                  ? "text-cinema-accent dark:text-orange-400"
                  : "text-gray-600 dark:text-gray-300 hover:text-cinema-accent dark:hover:text-orange-400"
              }`}
            >
              Trang chủ
            </Link>
            <Link
              to="/cinemas"
              className={`font-medium transition-colors ${
                isActiveRoute("/cinemas")
                  ? "text-cinema-accent dark:text-orange-400"
                  : "text-gray-600 dark:text-gray-300 hover:text-cinema-accent dark:hover:text-orange-400"
              }`}
            >
              Rạp chiếu
            </Link>
            <Link
              to="/bookings"
              className={`font-medium transition-colors ${
                isActiveRoute("/bookings")
                  ? "text-cinema-accent dark:text-orange-400"
                  : "text-gray-600 dark:text-gray-300 hover:text-cinema-accent dark:hover:text-orange-400"
              }`}
            >
              Vé của tôi
            </Link>
          </nav>

          {/* User Menu */}
          <div className="flex items-center space-x-4">
            {/* Dark Mode Toggle */}
            <button
              onClick={toggleTheme}
              className="p-2 rounded-lg text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
              aria-label="Toggle dark mode"
            >
              {isDark ? (
                <i className="fas fa-sun text-xl"></i>
              ) : (
                <i className="fas fa-moon text-xl"></i>
              )}
            </button>

            {isAuthenticated ? (
              <div className="flex items-center space-x-3">
                {/* Profile Icon with Dropdown */}
                <div className="relative profile-dropdown">
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={toggleProfileDropdown}
                      className="w-8 h-8 rounded-full overflow-hidden flex items-center justify-center hover:ring-2 hover:ring-cinema-accent transition-all cursor-pointer"
                      style={{
                        background: userProfile?.profileImage
                          ? `url(${userProfile.profileImage}) center/cover`
                          : 'linear-gradient(to right, var(--cinema-accent), var(--cinema-accent))'
                      }}
                    >
                      {!userProfile?.profileImage && (
                        <i className="fas fa-user text-white text-sm"></i>
                      )}
                    </button>
                    <span className="hidden sm:block text-sm font-medium text-gray-700 dark:text-gray-300">
                      {userProfile?.fullName || 'User'}
                    </span>
                  </div>

                  {/* Profile Dropdown */}
                  <AnimatePresence>
                    {isProfileDropdownOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="absolute right-0 mt-2 w-56 bg-white dark:bg-gray-800 rounded-md shadow-lg border border-gray-200 dark:border-gray-700 py-1 z-50"
                      >
                        <div className="px-4 py-2 border-b border-gray-100 dark:border-gray-700">
                          <div className="flex items-center space-x-3">
                            <div
                              className="w-10 h-10 rounded-full overflow-hidden flex items-center justify-center flex-shrink-0"
                              style={{
                                background: userProfile?.profileImage
                                  ? `url(${userProfile.profileImage}) center/cover`
                                  : 'linear-gradient(to right, var(--cinema-accent), var(--cinema-accent))'
                              }}
                            >
                              {!userProfile?.profileImage && (
                                <i className="fas fa-user text-white text-xs"></i>
                              )}
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                                {userProfile?.fullName || 'User'}
                              </p>
                              <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                                {userProfile?.email || 'Đã đăng nhập'}
                              </p>
                            </div>
                          </div>
                        </div>

                        <Link
                          to="/profile"
                          onClick={() => setIsProfileDropdownOpen(false)}
                          className="block px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                        >
                          <i className="fas fa-user mr-2"></i>
                          Hồ sơ
                        </Link>

                        <hr className="my-1 border-gray-200 dark:border-gray-700" />

                        <button
                          onClick={() => {
                            setIsProfileDropdownOpen(false);
                            handleLogout();
                          }}
                          className="block w-full text-left px-4 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                        >
                          <i className="fas fa-sign-out-alt mr-2"></i>
                          Đăng xuất
                        </button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            ) : (
              <Link
                to="/auth"
                className="bg-cinema-accent text-white px-4 py-2 rounded-lg hover:bg-orange-600 transition-colors font-medium"
              >
                Đăng nhập
              </Link>
            )}

            {/* Mobile menu button */}
            <button
              onClick={toggleMenu}
              className="md:hidden p-2 rounded-md text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
            >
              <i
                className={`fas ${isMenuOpen ? "fa-times" : "fa-bars"} text-lg`}
              ></i>
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        <motion.div
          initial={false}
          animate={{
            height: isMenuOpen ? "auto" : 0,
            opacity: isMenuOpen ? 1 : 0,
          }}
          transition={{ duration: 0.3 }}
          className="md:hidden overflow-hidden"
        >
          <div className="py-4 border-t border-gray-200 dark:border-gray-700">
            <nav className="flex flex-col space-y-4">
              <Link
                to="/"
                onClick={() => setIsMenuOpen(false)}
                className={`font-medium transition-colors ${
                  isActiveRoute("/")
                    ? "text-cinema-accent dark:text-orange-400"
                    : "text-gray-600 dark:text-gray-300 hover:text-cinema-accent dark:hover:text-orange-400"
                }`}
              >
                Trang chủ
              </Link>
              <Link
                to="/cinemas"
                onClick={() => setIsMenuOpen(false)}
                className={`font-medium transition-colors ${
                  isActiveRoute("/cinemas")
                    ? "text-cinema-accent dark:text-orange-400"
                    : "text-gray-600 dark:text-gray-300 hover:text-cinema-accent dark:hover:text-orange-400"
                }`}
              >
                Rạp chiếu
              </Link>
              <Link
                to="/bookings"
                onClick={() => setIsMenuOpen(false)}
                className={`font-medium transition-colors ${
                  isActiveRoute("/bookings")
                    ? "text-cinema-accent dark:text-orange-400"
                    : "text-gray-600 dark:text-gray-300 hover:text-cinema-accent dark:hover:text-orange-400"
                }`}
              >
                Vé của tôi
              </Link>

              {/* Mobile user info */}
              {isAuthenticated && (
                <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
                  <div className="flex items-center space-x-2 mb-2">
                    <div
                      className="w-8 h-8 rounded-full overflow-hidden flex items-center justify-center flex-shrink-0"
                      style={{
                        background: userProfile?.profileImage
                          ? `url(${userProfile.profileImage}) center/cover`
                          : 'linear-gradient(to right, var(--cinema-accent), var(--cinema-accent))'
                      }}
                    >
                      {!userProfile?.profileImage && (
                        <i className="fas fa-user text-white text-sm"></i>
                      )}
                    </div>
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                      {userProfile?.fullName || 'User'}
                    </span>
                  </div>
                  <button
                    onClick={handleLogout}
                    className="text-gray-600 dark:text-gray-300 hover:text-red-600 dark:hover:text-red-400 text-sm font-medium transition-colors"
                  >
                    Đăng xuất
                  </button>
                </div>
              )}
            </nav>
          </div>
        </motion.div>
      </div>
    </header>
  );
};

export default Header;
