import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";

const Footer = () => {
  return (
    <footer className="bg-gradient-to-br from-gray-900 via-cinema-primary to-gray-900 border-t border-white/10 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Brand Section */}
          <div className="space-y-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
            >
              <div className="flex items-center gap-2 mb-4">
                <div className="w-10 h-10 bg-gradient-to-br from-cinema-primary to-cinema-accent rounded-lg flex items-center justify-center">
                  <i className="fas fa-film text-white text-xl"></i>
                </div>
                <span className="text-2xl font-bold text-white">CinemaHay</span>
              </div>
              <p className="text-gray-300 text-sm leading-relaxed">
                Hệ thống rạp chiếu phim hiện đại, mang đến trải nghiệm xem phim tuyệt vời nhất với chất lượng hình ảnh và âm thanh đỉnh cao.
              </p>
            </motion.div>
          </div>

          {/* Quick Links */}
          <div className="space-y-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.1 }}
            >
              <h3 className="text-white font-bold text-lg mb-4 flex items-center gap-2">
                <i className="fas fa-link text-cinema-accent"></i>
                Liên kết nhanh
              </h3>
              <ul className="space-y-2">
                <li>
                  <Link
                    to="/"
                    className="text-gray-300 hover:text-cinema-accent transition-colors flex items-center gap-2 group"
                  >
                    <i className="fas fa-chevron-right text-xs opacity-0 group-hover:opacity-100 transition-opacity"></i>
                    Trang chủ
                  </Link>
                </li>
                <li>
                  <Link
                    to="/movies"
                    className="text-gray-300 hover:text-cinema-accent transition-colors flex items-center gap-2 group"
                  >
                    <i className="fas fa-chevron-right text-xs opacity-0 group-hover:opacity-100 transition-opacity"></i>
                    Danh sách phim
                  </Link>
                </li>
                <li>
                  <Link
                    to="/cinemas"
                    className="text-gray-300 hover:text-cinema-accent transition-colors flex items-center gap-2 group"
                  >
                    <i className="fas fa-chevron-right text-xs opacity-0 group-hover:opacity-100 transition-opacity"></i>
                    Rạp chiếu
                  </Link>
                </li>
                <li>
                  <Link
                    to="/bookings"
                    className="text-gray-300 hover:text-cinema-accent transition-colors flex items-center gap-2 group"
                  >
                    <i className="fas fa-chevron-right text-xs opacity-0 group-hover:opacity-100 transition-opacity"></i>
                    Vé của tôi
                  </Link>
                </li>
              </ul>
            </motion.div>
          </div>

          {/* Contact Info */}
          <div className="space-y-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.2 }}
            >
              <h3 className="text-white font-bold text-lg mb-4 flex items-center gap-2">
                <i className="fas fa-phone text-cinema-accent"></i>
                Liên hệ
              </h3>
              <ul className="space-y-3">
                <li className="flex items-start gap-3">
                  <i className="fas fa-map-marker-alt text-cinema-accent mt-1"></i>
                  <div>
                    <p className="text-gray-300 text-sm">
                      137 Nguyễn Văn Linh, P, Hải Châu
                    </p>
                    <p className="text-gray-300 text-sm">
                      Đà Nẵng 084236, Việt Nam
                    </p>
                  </div>
                </li>
                <li className="flex items-center gap-3">
                  <i className="fas fa-phone text-cinema-accent"></i>
                  <a
                    href="tel:19001234"
                    className="text-gray-300 hover:text-cinema-accent transition-colors text-sm"
                  >
                    1900 1234
                  </a>
                </li>
                <li className="flex items-center gap-3">
                  <i className="fas fa-envelope text-cinema-accent"></i>
                  <a
                    href="mailto:support@cinemahay.com"
                    className="text-gray-300 hover:text-cinema-accent transition-colors text-sm"
                  >
                    support@cinemahay.com
                  </a>
                </li>
              </ul>
            </motion.div>
          </div>

          {/* Social Media */}
          <div className="space-y-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.3 }}
            >
              <h3 className="text-white font-bold text-lg mb-4 flex items-center gap-2">
                <i className="fas fa-share-alt text-cinema-accent"></i>
                Theo dõi chúng tôi
              </h3>
              <div className="flex gap-4">
                <motion.a
                  href="https://facebook.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                  className="w-10 h-10 bg-white/10 hover:bg-cinema-accent rounded-lg flex items-center justify-center text-white transition-colors"
                >
                  <i className="fab fa-facebook-f"></i>
                </motion.a>
                <motion.a
                  href="https://twitter.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                  className="w-10 h-10 bg-white/10 hover:bg-cinema-accent rounded-lg flex items-center justify-center text-white transition-colors"
                >
                  <i className="fab fa-twitter"></i>
                </motion.a>
                <motion.a
                  href="https://instagram.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                  className="w-10 h-10 bg-white/10 hover:bg-cinema-accent rounded-lg flex items-center justify-center text-white transition-colors"
                >
                  <i className="fab fa-instagram"></i>
                </motion.a>
                <motion.a
                  href="https://youtube.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                  className="w-10 h-10 bg-white/10 hover:bg-cinema-accent rounded-lg flex items-center justify-center text-white transition-colors"
                >
                  <i className="fab fa-youtube"></i>
                </motion.a>
              </div>
              <div className="mt-6 pt-6 border-t border-white/10">
                <p className="text-gray-400 text-xs mb-2">Giờ mở cửa:</p>
                <p className="text-gray-300 text-sm">8:00 - 23:00 (Hàng ngày)</p>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Bottom Bar */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="mt-12 pt-8 border-t border-white/10 flex flex-col md:flex-row justify-between items-center gap-4"
        >
          <p className="text-gray-400 text-sm text-center md:text-left">
            © {new Date().getFullYear()} CinemaHay. Tất cả quyền được bảo lưu.
          </p>
          <div className="flex gap-6 text-sm">
            <Link
              to="#"
              className="text-gray-400 hover:text-cinema-accent transition-colors"
            >
              Chính sách bảo mật
            </Link>
            <Link
              to="#"
              className="text-gray-400 hover:text-cinema-accent transition-colors"
            >
              Điều khoản sử dụng
            </Link>
            <Link
              to="#"
              className="text-gray-400 hover:text-cinema-accent transition-colors"
            >
              Hỗ trợ
            </Link>
          </div>
        </motion.div>
      </div>
    </footer>
  );
};

export default Footer;

