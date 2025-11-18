import React from 'react';
import { Link } from 'react-router-dom';

const CinemaCard = ({ cinema }) => {
  const {
    id,
    name,
    address,
    image,
    rating,
    facilities,
    distance
  } = cinema;

  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow duration-300">
      <Link to={`/cinema/${id}`}>
        <div className="relative">
          <img
            src={image || '/placeholder-cinema.jpg'}
            alt={name}
            className="w-full h-48 object-cover"
          />
          <div className="absolute top-2 right-2 bg-cinema-gold text-black px-2 py-1 rounded text-sm font-bold">
            {rating}/5
          </div>
        </div>
        
        <div className="p-4">
          <h3 className="font-bold text-lg mb-2 text-gray-800">
            {name}
          </h3>
          
          <p className="text-gray-600 text-sm mb-3 line-clamp-2">
            {address}
          </p>
          
          {distance && (
            <div className="text-sm text-gray-500 mb-3">
              <i className="fas fa-map-marker-alt mr-1"></i>
              Cách đây {distance} km
            </div>
          )}
          
          <div className="flex flex-wrap gap-1 mb-3">
            {facilities?.slice(0, 3).map((facility, index) => (
              <span
                key={index}
                className="bg-gray-100 text-gray-700 px-2 py-1 rounded text-xs"
              >
                {facility}
              </span>
            ))}
            {facilities?.length > 3 && (
              <span className="text-gray-500 text-xs">+{facilities.length - 3} khác</span>
            )}
          </div>
          
          <div className="flex items-center justify-between">
            <span className="text-cinema-accent font-bold">
              Xem lịch chiếu
            </span>
            <i className="fas fa-arrow-right text-cinema-accent"></i>
          </div>
        </div>
      </Link>
    </div>
  );
};

export default CinemaCard;
