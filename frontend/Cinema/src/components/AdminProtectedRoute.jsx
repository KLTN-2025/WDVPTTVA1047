import React, { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { getCurrentUser, isAuthenticated } from '../services/authService';

const AdminProtectedRoute = ({ children }) => {
  const [isLoading, setIsLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    const checkAdminRole = async () => {
      try {
        // Kiểm tra xem user có đăng nhập không
        if (!isAuthenticated()) {
          setIsAdmin(false);
          setIsLoading(false);
          return;
        }

        // Gọi API để lấy thông tin user
        const userResponse = await getCurrentUser();
        
        if (userResponse.success && userResponse.data) {
          // Kiểm tra role ADMIN
          setIsAdmin(userResponse.data.role === 'ADMIN');
        } else {
          setIsAdmin(false);
        }
      } catch (error) {
        console.error('Error checking admin role:', error);
        setIsAdmin(false);
      } finally {
        setIsLoading(false);
      }
    };

    checkAdminRole();
  }, []);

  // Hiển thị loading khi đang kiểm tra quyền
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Đang kiểm tra quyền truy cập...</p>
        </div>
      </div>
    );
  }

  // Redirect nếu không phải admin
  if (!isAdmin) {
    return <Navigate to="/" replace />;
  }

  // Hiển thị nội dung admin nếu có quyền
  return children;
};

export default AdminProtectedRoute;
