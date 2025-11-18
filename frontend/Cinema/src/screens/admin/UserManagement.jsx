import React, { useState, useEffect } from "react";
import {
  UserIcon,
  TrashIcon,
  CheckCircleIcon,
  ClockIcon,
} from "@heroicons/react/24/outline";
import { getAllUsers, updateUserStatus, deleteUser } from "../../services/adminService";
import toast from "react-hot-toast";

const UserManagement = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await getAllUsers();
      if (result.success) {
        // Chỉ lấy USER role, không lấy ADMIN
        const userList = (result.data || []).filter(u => u.role === "USER");
        setUsers(userList);
      } else {
        setError(result.message);
        toast.error(result.message || "Không lấy được danh sách người dùng");
      }
    } catch (err) {
      setError("Có lỗi xảy ra khi tải danh sách người dùng");
      console.error("Error loading users:", err);
    } finally {
      setLoading(false);
    }
  };

  const getVietnameseStatus = (status) => {
    const statusMap = {
      ACTIVE: "Hoạt động",
      INACTIVE: "Không hoạt động",
      LOCKED: "Bị khóa",
    };
    return statusMap[status] || "Chưa xác định";
  };

  const getStatusBadge = (status) => {
    const statusClasses = {
      ACTIVE: "bg-green-100 text-green-800",
      INACTIVE: "bg-gray-100 text-gray-800",
      LOCKED: "bg-red-100 text-red-800",
    };

    const displayStatus = getVietnameseStatus(status);

    return (
      <span
        className={`px-2 py-1 text-xs font-medium rounded-full ${
          statusClasses[status] || "bg-gray-100 text-gray-800"
        }`}
      >
        {displayStatus}
      </span>
    );
  };

  const getVietnameseRole = (role) => {
    const roleMap = {
      ADMIN: "Quản trị viên",
      USER: "Người dùng",
    };
    return roleMap[role] || "Chưa xác định";
  };

  const getRoleBadge = (role) => {
    const roleClasses = {
      ADMIN: "bg-purple-100 text-purple-800",
      USER: "bg-blue-100 text-blue-800",
    };

    const displayRole = getVietnameseRole(role);

    return (
      <span
        className={`px-2 py-1 text-xs font-medium rounded-full ${
          roleClasses[role] || "bg-gray-100 text-gray-800"
        }`}
      >
        {displayRole}
      </span>
    );
  };

  // Không cần filter nữa vì đã filter ở loadUsers
  const filteredUsers = users;

  const handleUpdateStatus = async (userId, newStatus) => {
    try {
      const result = await updateUserStatus(userId, newStatus);
      if (result.success) {
        await loadUsers();
        toast.success("Cập nhật trạng thái thành công");
      } else {
        toast.error(result.message || "Cập nhật trạng thái thất bại");
      }
    } catch (err) {
      toast.error("Có lỗi xảy ra khi cập nhật trạng thái");
    }
  };

  const handleDeleteUser = async (user) => {
    if (!window.confirm(`Bạn có chắc chắn muốn xóa người dùng "${user.email}"?`)) {
      return;
    }

    try {
      const result = await deleteUser(user.userId);
      if (result.success) {
        await loadUsers();
        toast.success("Xóa người dùng thành công");
      } else {
        toast.error(result.message || "Xóa người dùng thất bại");
      }
    } catch (err) {
      toast.error("Có lỗi xảy ra khi xóa người dùng");
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString("vi-VN", {
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch (e) {
      return "N/A";
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Quản lý người dùng</h1>
          <p className="text-gray-600">Quản lý danh sách người dùng trong hệ thống</p>
        </div>
      </div>

      {/* Summary Stats - Moved to top */}
      {!loading && !error && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white p-4 rounded-lg shadow">
            <div className="text-sm font-medium text-gray-500">Tổng số người dùng</div>
            <div className="text-2xl font-bold text-gray-900">{users.length}</div>
          </div>
          <div className="bg-white p-4 rounded-lg shadow">
            <div className="text-sm font-medium text-gray-500">Người dùng hoạt động</div>
            <div className="text-2xl font-bold text-green-600">
              {users.filter((u) => u.status === "ACTIVE").length}
            </div>
          </div>
          <div className="bg-white p-4 rounded-lg shadow">
            <div className="text-sm font-medium text-gray-500">Người dùng không hoạt động</div>
            <div className="text-2xl font-bold text-orange-600">
              {users.filter((u) => u.status !== "ACTIVE").length}
            </div>
          </div>
        </div>
      )}

      {/* Loading and Error States */}
      {loading && (
        <div className="bg-white p-8 rounded-lg shadow text-center">
          <div className="text-gray-600">Đang tải danh sách người dùng...</div>
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 p-4 rounded-lg">
          <div className="text-red-700">Lỗi: {error}</div>
          <button
            onClick={loadUsers}
            className="mt-2 text-sm text-red-600 hover:text-red-800 underline"
          >
            Thử lại
          </button>
        </div>
      )}

      {/* Users Table */}
      {!loading && !error && (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Người dùng
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Email
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Trạng thái
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Ngày tạo
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Thao tác
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredUsers.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="px-6 py-4 text-center text-sm text-gray-500">
                      Không có người dùng nào
                    </td>
                  </tr>
                ) : (
                  filteredUsers.map((user) => (
                    <tr key={user.userId} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="flex-shrink-0 h-10 w-10 bg-gray-200 rounded-full flex items-center justify-center">
                            {user.profileImage ? (
                              <img
                                src={user.profileImage}
                                alt={user.fullName || user.email}
                                className="h-10 w-10 rounded-full object-cover"
                              />
                            ) : (
                              <UserIcon className="h-6 w-6 text-gray-400" />
                            )}
                          </div>
                          <div className="ml-4">
                            <div className="text-sm font-medium text-gray-900">
                              {user.fullName || "Chưa có tên"}
                            </div>
                            <div className="text-sm text-gray-500">
                              ID: {user.userId}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{user.email}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {getStatusBadge(user.status)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {formatDate(user.createdAt)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex space-x-2">
                          {user.status === "ACTIVE" ? (
                            <button
                              onClick={() => handleUpdateStatus(user.userId, "LOCKED")}
                              className="text-red-600 hover:text-red-900"
                              title="Khóa tài khoản"
                            >
                              <ClockIcon className="h-5 w-5" />
                            </button>
                          ) : (
                            <button
                              onClick={() => handleUpdateStatus(user.userId, "ACTIVE")}
                              className="text-green-600 hover:text-green-900"
                              title="Kích hoạt"
                            >
                              <CheckCircleIcon className="h-5 w-5" />
                            </button>
                          )}
                          <button
                            onClick={() => handleDeleteUser(user)}
                            className="text-red-600 hover:text-red-900"
                            title="Xóa người dùng"
                          >
                            <TrashIcon className="h-5 w-5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

    </div>
  );
};

export default UserManagement;

