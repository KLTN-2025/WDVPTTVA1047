import React, { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";

const MovieCard = ({ movie }) => {
  const { id, title, poster, genre, duration, releaseDate } = movie;

  const [imageError, setImageError] = useState(false);

  const handleImageError = () => {
    setImageError(true);
  };

  return (
    <motion.div 
      whileHover={{ y: -8 }} 
      className="card-modern group overflow-hidden bg-white dark:bg-gray-800 rounded-xl shadow-lg hover:shadow-2xl transition-all duration-300"
    >
      <Link to={`/detail-movie/${id}`}>
        <div className="relative overflow-hidden">
          {imageError ? (
            <div className="w-full h-56 bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-700 dark:to-gray-800 flex items-center justify-center">
              <div className="text-center text-gray-500 dark:text-gray-400">
                <i className="fas fa-film text-4xl mb-2 text-cinema-accent"></i>
                <p className="text-sm font-medium">Không có hình ảnh</p>
              </div>
            </div>
          ) : (
            <div className="relative w-full h-56 overflow-hidden">
              <img
                src={poster}
                alt={title}
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                onError={handleImageError}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            </div>
          )}
        </div>
        
        <div className="p-5 bg-white dark:bg-gray-800">
          {/* Title */}
          <h3 className="font-bold text-lg mb-3 text-gray-900 dark:text-white line-clamp-2 group-hover:text-cinema-accent transition-colors min-h-[3rem]">
            {title}
          </h3>
          
          {/* Genre and Duration */}
          <div className="flex flex-wrap items-center gap-2 mb-3">
            {genre && (
              <span className="bg-gradient-to-r from-cinema-accent/10 to-orange-100 dark:from-cinema-accent/20 dark:to-orange-900/30 text-cinema-accent px-3 py-1 rounded-full text-xs font-semibold border border-cinema-accent/20">
                {genre}
              </span>
            )}
            {duration && (
              <span className="text-gray-600 dark:text-gray-400 flex items-center text-xs font-medium">
                <i className="fas fa-clock mr-1.5 text-cinema-accent"></i>
                {duration} phút
              </span>
            )}
          </div>
          
          {/* Release Date */}
          {releaseDate && (
            <div className="flex items-center text-xs text-gray-500 dark:text-gray-400 mb-4">
              <i className="fas fa-calendar-alt mr-1.5 text-cinema-accent"></i>
              <span>{new Date(releaseDate).toLocaleDateString("vi-VN", {
                day: "numeric",
                month: "numeric",
                year: "numeric"
              })}</span>
            </div>
          )}
          
          {/* Action Button */}
          <div className="pt-3 border-t border-gray-100 dark:border-gray-700">
            <motion.button 
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="w-full bg-gradient-to-r from-cinema-accent to-orange-600 text-white px-4 py-2.5 rounded-lg font-semibold hover:shadow-lg transition-all duration-300 flex items-center justify-center gap-2 text-sm"
            >
              <i className="fas fa-ticket-alt"></i>
              <span>Đặt vé</span>
            </motion.button>
          </div>
        </div>
      </Link>
    </motion.div>
  );
};

export default MovieCard;
