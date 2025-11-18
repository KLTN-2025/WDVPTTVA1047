import axios from 'axios';
import Cookies from 'js-cookie';
import toast from 'react-hot-toast';

// Setup axios interceptor để tự động logout khi user bị block/inactive
axios.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    // Nếu nhận được 403 Forbidden (user bị block/inactive)
    if (error.response?.status === 403) {
      const message = error.response?.data?.message;
      
      // Kiểm tra xem có phải lỗi do user bị block/inactive không
      if (message && (
        message.includes('bị khóa') || 
        message.includes('không hoạt động') ||
        message.includes('Tài khoản')
      )) {
        // Xóa token và logout user
        Cookies.remove('token');
        
        // Hiển thị thông báo lỗi
        toast.error(message || 'Tài khoản của bạn không hoạt động. Vui lòng đăng nhập lại.');
        
        // Redirect về trang login sau 1 giây
        setTimeout(() => {
          if (typeof window !== 'undefined') {
            window.location.href = '/auth';
          }
        }, 1500);
        
        // Trả về error để không xử lý tiếp
        return Promise.reject(error);
      }
    }
    
    return Promise.reject(error);
  }
);

export default axios;

