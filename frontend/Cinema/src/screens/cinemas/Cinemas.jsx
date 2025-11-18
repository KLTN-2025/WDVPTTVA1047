import React from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";

const Cinemas = () => {
  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white dark:from-gray-900 dark:to-gray-800">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-cinema-primary via-cinema-secondary to-cinema-primary text-white overflow-hidden">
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
              <div className="w-24 h-24 bg-cinema-gradient rounded-full flex items-center justify-center mx-auto shadow-cinema-lg">
                <i className="fas fa-building text-white text-4xl"></i>
              </div>
            </motion.div>
            <h1 className="text-5xl md:text-7xl font-bold mb-6 bg-gradient-to-r from-white via-cinema-gold to-white bg-clip-text text-transparent">
              Rạp Chiếu CinemaHay
            </h1>
            <p className="text-xl md:text-2xl mb-10 text-gray-200 max-w-3xl mx-auto leading-relaxed">
              Trải nghiệm xem phim đẳng cấp với hệ thống rạp chiếu hiện đại và tiện nghi nhất
            </p>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.4 }}
            >
              <a
                href="https://www.google.com/maps/search/?api=1&query=137%20Nguy%E1%BB%85n%20V%C4%83n%20Linh,%20P,%20H%E1%BA%A3i%20Ch%C3%A2u,%20%C4%90%C3%A0%20N%E1%BA%B5ng%20084236,%20Vi%E1%BB%87t%20Nam"
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary inline-flex items-center justify-center group"
              >
                <i className="fas fa-map-marker-alt mr-2 group-hover:scale-110 transition-transform"></i>
                Xem vị trí trên bản đồ
              </a>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Cinema Info Section */}
      <section className="py-20 bg-white dark:bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-4">
              Về Rạp Chiếu Của Chúng Tôi
            </h2>
            <p className="text-lg text-gray-600 dark:text-gray-300 max-w-3xl mx-auto">
              CinemaHay tự hào là hệ thống rạp chiếu phim hiện đại, mang đến cho khán giả những trải nghiệm xem phim tuyệt vời nhất
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center mb-20">
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
              className="space-y-6"
            >
              <div className="bg-gradient-to-br from-cinema-accent/10 to-orange-600/10 dark:from-cinema-accent/20 dark:to-orange-600/20 rounded-2xl p-8 border border-cinema-accent/20">
                <div className="flex items-center mb-4">
                  <div className="w-16 h-16 bg-cinema-gradient rounded-xl flex items-center justify-center mr-4">
                    <i className="fas fa-map-marker-alt text-white text-2xl"></i>
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold text-gray-900 dark:text-white">Địa Chỉ</h3>
                    <p className="text-gray-600 dark:text-gray-300">Trường Đại Học Duy Tân</p>
                  </div>
                </div>
                <p className="text-gray-700 dark:text-gray-200 leading-relaxed">
                  <strong>Địa chỉ chi tiết:</strong> 137 Nguyễn Văn Linh, Phường Hải Châu, Quận Hải Châu, Đà Nẵng 550000, Việt Nam
                </p>
                <p className="text-gray-700 dark:text-gray-200 leading-relaxed mt-4">
                  Rạp chiếu CinemaHay tọa lạc tại khu vực trung tâm thành phố Đà Nẵng, thuận tiện cho việc di chuyển và tiếp cận của khán giả. Với vị trí đắc địa, chúng tôi mang đến không gian giải trí hoàn hảo cho mọi người.
                </p>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
              className="relative"
            >
              <div className="rounded-2xl overflow-hidden h-96 shadow-lg">
                <img
                  src="https://toplist.vn/images/800px/-848400.jpg"
                  alt="Hình ảnh rạp chiếu"
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='600'%3E%3Crect fill='%23ddd' width='800' height='600'/%3E%3Ctext fill='%23999' font-family='sans-serif' font-size='20' dy='10.5' font-weight='bold' x='50%25' y='50%25' text-anchor='middle'%3EKhông thể tải ảnh%3C/text%3E%3C/svg%3E";
                  }}
                />
              </div>
            </motion.div>
          </div>

          {/* Features Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-20">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="bg-gradient-to-br from-white to-gray-50 dark:from-gray-800 dark:to-gray-900 rounded-2xl p-8 shadow-lg hover:shadow-xl transition-shadow"
            >
              <div className="w-16 h-16 bg-cinema-gradient rounded-xl flex items-center justify-center mb-6">
                <i className="fas fa-film text-white text-2xl"></i>
              </div>
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">Hệ Thống Chiếu Phim</h3>
              <p className="text-gray-600 dark:text-gray-300 leading-relaxed">
                Sử dụng công nghệ chiếu phim kỹ thuật số tiên tiến nhất với độ phân giải 4K và hệ thống âm thanh Dolby Atmos, mang đến trải nghiệm xem phim sống động và chân thực nhất.
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, delay: 0.4 }}
              className="bg-gradient-to-br from-white to-gray-50 dark:from-gray-800 dark:to-gray-900 rounded-2xl p-8 shadow-lg hover:shadow-xl transition-shadow"
            >
              <div className="w-16 h-16 bg-cinema-gradient rounded-xl flex items-center justify-center mb-6">
                <i className="fas fa-couch text-white text-2xl"></i>
              </div>
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">Ghế Ngồi Tiện Nghi</h3>
              <p className="text-gray-600 dark:text-gray-300 leading-relaxed">
                Ghế ngồi được thiết kế ergonomic với đệm cao cấp, có thể điều chỉnh độ nghiêng, mang đến sự thoải mái tối đa cho khán giả trong suốt thời gian xem phim.
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, delay: 0.6 }}
              className="bg-gradient-to-br from-white to-gray-50 dark:from-gray-800 dark:to-gray-900 rounded-2xl p-8 shadow-lg hover:shadow-xl transition-shadow"
            >
              <div className="w-16 h-16 bg-cinema-gradient rounded-xl flex items-center justify-center mb-6">
                <i className="fas fa-wind text-white text-2xl"></i>
              </div>
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">Hệ Thống Điều Hòa</h3>
              <p className="text-gray-600 dark:text-gray-300 leading-relaxed">
                Hệ thống điều hòa không khí hiện đại, tự động điều chỉnh nhiệt độ phù hợp, đảm bảo không gian xem phim luôn mát mẻ và dễ chịu trong mọi thời tiết.
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Room Types Section */}
      <section className="py-20 bg-gradient-to-b from-gray-50 to-white dark:from-gray-800 dark:to-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-4">
              Các Loại Phòng Chiếu
            </h2>
            <p className="text-lg text-gray-600 dark:text-gray-300 max-w-3xl mx-auto">
              Chúng tôi cung cấp nhiều loại phòng chiếu với tiêu chuẩn khác nhau để phù hợp với nhu cầu của mọi khán giả
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-8">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
              className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow"
            >
              <div className="h-48 bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center">
                <i className="fas fa-users text-white text-6xl"></i>
              </div>
              <div className="p-6">
                <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">Phòng Chiếu Thường</h3>
                <p className="text-gray-600 dark:text-gray-300 mb-4 leading-relaxed">
                  Phòng chiếu tiêu chuẩn với sức chứa lớn, phù hợp cho các bộ phim bom tấn và các buổi chiếu thường ngày. Ghế ngồi thoải mái với khoảng cách hợp lý.
                </p>
                <ul className="space-y-2 text-gray-600 dark:text-gray-300">
                  <li><i className="fas fa-check text-cinema-accent mr-2"></i>Sức chứa: 100-150 ghế</li>
                  <li><i className="fas fa-check text-cinema-accent mr-2"></i>Màn hình lớn</li>
                  <li><i className="fas fa-check text-cinema-accent mr-2"></i>Âm thanh chất lượng cao</li>
                </ul>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow"
            >
              <div className="h-48 bg-gradient-to-br from-purple-500 to-purple-600 flex items-center justify-center">
                <i className="fas fa-star text-white text-6xl"></i>
              </div>
              <div className="p-6">
                <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">Phòng Chiếu VIP</h3>
                <p className="text-gray-600 dark:text-gray-300 mb-4 leading-relaxed">
                  Phòng chiếu cao cấp với ghế ngồi VIP rộng rãi, có thể điều chỉnh và massage. Không gian riêng tư, sang trọng cho trải nghiệm xem phim đẳng cấp.
                </p>
                <ul className="space-y-2 text-gray-600 dark:text-gray-300">
                  <li><i className="fas fa-check text-cinema-accent mr-2"></i>Sức chứa: 30-50 ghế</li>
                  <li><i className="fas fa-check text-cinema-accent mr-2"></i>Ghế massage VIP</li>
                  <li><i className="fas fa-check text-cinema-accent mr-2"></i>Dịch vụ ăn uống tại chỗ</li>
                </ul>
              </div>
            </motion.div>

            {/* Thẻ phòng chiếu đôi đã được loại bỏ theo yêu cầu */}
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section className="py-20 bg-white dark:bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-4">
              Dịch Vụ & Tiện Ích
            </h2>
            <p className="text-lg text-gray-600 dark:text-gray-300 max-w-3xl mx-auto">
              Ngoài trải nghiệm xem phim tuyệt vời, chúng tôi còn cung cấp nhiều dịch vụ và tiện ích khác
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { icon: "fa-utensils", title: "Quầy Bán Đồ Ăn", desc: "Bỏng ngô, nước ngọt, snack và nhiều món ăn khác" },
              { icon: "fa-wifi", title: "WiFi Miễn Phí", desc: "Kết nối internet tốc độ cao trong toàn bộ rạp" },
              { icon: "fa-parking", title: "Bãi Đỗ Xe", desc: "Bãi đỗ xe rộng rãi, miễn phí cho khách hàng" },
              { icon: "fa-credit-card", title: "Thanh Toán", desc: "Chấp nhận nhiều hình thức thanh toán hiện đại" },
              { icon: "fa-ticket-alt", title: "Đặt Vé Online", desc: "Đặt vé trực tuyến nhanh chóng và tiện lợi" },
              { icon: "fa-mobile-alt", title: "App Mobile", desc: "Ứng dụng di động với nhiều tính năng tiện ích" },
              { icon: "fa-gift", title: "Chương Trình Khuyến Mãi", desc: "Nhiều ưu đãi và khuyến mãi hấp dẫn" },
              { icon: "fa-headset", title: "Hỗ Trợ 24/7", desc: "Đội ngũ hỗ trợ khách hàng chuyên nghiệp" },
            ].map((service, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8, delay: index * 0.1 }}
                className="bg-gradient-to-br from-gray-50 to-white dark:from-gray-800 dark:to-gray-900 rounded-xl p-6 text-center hover:shadow-lg transition-shadow"
              >
                <div className="w-16 h-16 bg-cinema-gradient rounded-xl flex items-center justify-center mx-auto mb-4">
                  <i className={`fas ${service.icon} text-white text-2xl`}></i>
                </div>
                <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">{service.title}</h3>
                <p className="text-gray-600 dark:text-gray-300 text-sm">{service.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section className="py-20 bg-gradient-to-br from-cinema-primary to-cinema-secondary text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="text-center mb-12"
          >
            <h2 className="text-4xl md:text-5xl font-bold mb-4">Liên Hệ Với Chúng Tôi</h2>
            <p className="text-xl text-gray-200 max-w-3xl mx-auto">
              Có câu hỏi hoặc cần hỗ trợ? Hãy liên hệ với chúng tôi qua các phương thức sau
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
              className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 text-center"
            >
              <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <i className="fas fa-phone text-white text-2xl"></i>
              </div>
              <h3 className="text-2xl font-bold mb-2">Điện Thoại</h3>
              <p className="text-gray-200">Hotline: 1900 1234</p>
              <p className="text-gray-200">Điện thoại: (0236) 123 4567</p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 text-center"
            >
              <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <i className="fas fa-envelope text-white text-2xl"></i>
              </div>
              <h3 className="text-2xl font-bold mb-2">Email</h3>
              <p className="text-gray-200">info@cinemahay.vn</p>
              <p className="text-gray-200">support@cinemahay.vn</p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, delay: 0.4 }}
              className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 text-center"
            >
              <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <i className="fas fa-clock text-white text-2xl"></i>
              </div>
              <h3 className="text-2xl font-bold mb-2">Giờ Làm Việc</h3>
              <p className="text-gray-200">Thứ 2 - Chủ Nhật</p>
              <p className="text-gray-200">8:00 - 23:00</p>
            </motion.div>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.6 }}
            className="mt-12 text-center"
          >
            <Link
              to="/"
              className="btn-primary inline-flex items-center justify-center group"
            >
              <i className="fas fa-arrow-left mr-2 group-hover:-translate-x-1 transition-transform"></i>
              Quay lại trang chủ
            </Link>
          </motion.div>
        </div>
      </section>
    </div>
  );
};

export default Cinemas;

