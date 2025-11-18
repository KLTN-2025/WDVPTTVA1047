import React, { useState } from "react";
import { Link, useLocation, Routes, Route, Navigate } from "react-router-dom";
import { motion } from "framer-motion";
import MoviesManagement from "./MoviesManagement";
import RevenueManagement from "./RevenueManagement";
import ShowtimeManagement from "./ShowtimeManagement";
import UserManagement from "./UserManagement";
import VoucherManagement from "./VoucherManagement";
import { logout } from "../../services/authService";
import {
  FilmIcon,
  CurrencyDollarIcon,
  CalendarIcon,
  Bars3Icon,
  XMarkIcon,
  UserCircleIcon,
  UsersIcon,
  ArrowRightOnRectangleIcon,
} from "@heroicons/react/24/outline";

const AdminLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();

  const menuItems = [
    {
      name: "Phim",
      href: "/admin/movies",
      icon: FilmIcon,
    },
    {
      name: "Suất chiếu",
      href: "/admin/showtimes",
      icon: CalendarIcon,
    },
    {
      name: "Doanh thu",
      href: "/admin/revenue",
      icon: CurrencyDollarIcon,
    },
    {
      name: "Voucher",
      href: "/admin/vouchers",
      icon: Bars3Icon,
    },
    {
      name: "Người dùng",
      href: "/admin/users",
      icon: UsersIcon,
    },
  ];

  const isActive = (href) => location.pathname === href;

  const handleLogout = () => {
    logout();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-gray-100 to-gray-50">
      {/* Background decoration */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 right-0 w-96 h-96 bg-cinema-accent/10 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-cinema-primary/10 rounded-full blur-3xl"></div>
      </div>

      {/* Mobile sidebar */}
      <motion.div
        className={`fixed inset-0 z-40 lg:hidden ${
          sidebarOpen ? "block" : "hidden"
        }`}
        initial={false}
      >
        <div
          className="fixed inset-0 bg-black/50 backdrop-blur-sm"
          onClick={() => setSidebarOpen(false)}
        />
        <motion.div
          className="fixed inset-y-0 left-0 flex w-72 flex-col bg-gradient-to-br from-cinema-primary via-cinema-secondary to-gray-900 shadow-2xl"
          initial={{ x: -300 }}
          animate={{ x: 0 }}
          exit={{ x: -300 }}
          transition={{ type: "spring", damping: 25 }}
        >
          <div className="flex h-20 items-center justify-between px-6 border-b border-white/10">
            <h1 className="text-2xl font-bold bg-gradient-to-r from-white to-gray-200 bg-clip-text text-transparent">
              Admin Panel
            </h1>
            <button
              onClick={() => setSidebarOpen(false)}
              className="text-white/70 hover:text-white transition-colors"
            >
              <XMarkIcon className="h-6 w-6" />
            </button>
          </div>
          <nav className="flex-1 px-4 py-6 space-y-2">
            {menuItems.map((item, index) => {
              const Icon = item.icon;
              const active = isActive(item.href);
              return (
                <motion.div
                  key={item.name}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Link
                    to={item.href}
                    className={`flex items-center px-4 py-3 text-sm font-medium rounded-xl transition-all duration-300 ${
                      active
                        ? "bg-cinema-accent text-white shadow-lg shadow-cinema-accent/50"
                        : "text-white/70 hover:bg-white/10 hover:text-white"
                    }`}
                    onClick={() => setSidebarOpen(false)}
                  >
                    <Icon
                      className={`mr-3 h-5 w-5 ${active ? "scale-110" : ""}`}
                    />
                    {item.name}
                  </Link>
                </motion.div>
              );
            })}
          </nav>
          <div className="flex-shrink-0 border-t border-white/10 p-4">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center">
                <div className="p-2 bg-white/10 rounded-lg">
                  <UserCircleIcon className="h-8 w-8 text-white" />
                </div>
                <div className="ml-3">
                  <p className="text-sm font-medium text-white">Admin User</p>
                  <p className="text-xs text-white/60">Quản trị viên</p>
                </div>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="w-full flex items-center justify-center px-4 py-2 text-sm font-medium text-white/70 hover:text-white hover:bg-white/10 rounded-lg transition-all duration-200"
            >
              <ArrowRightOnRectangleIcon className="h-5 w-5 mr-2" />
              <span>Đăng xuất</span>
            </button>
          </div>
        </motion.div>
      </motion.div>

      {/* Desktop sidebar */}
      <div className="hidden lg:fixed lg:inset-y-0 lg:flex lg:w-72 lg:flex-col">
        <div className="flex min-h-0 flex-1 flex-col bg-gradient-to-br from-cinema-primary via-cinema-secondary to-gray-900 shadow-2xl">
          <div className="flex h-20 items-center px-6 border-b border-white/10">
            <h1 className="text-2xl font-bold bg-gradient-to-r from-white to-gray-200 bg-clip-text text-transparent">
              Admin Panel
            </h1>
          </div>
          <nav className="flex-1 px-4 py-6 space-y-2">
            {menuItems.map((item, index) => {
              const Icon = item.icon;
              const active = isActive(item.href);
              return (
                <motion.div
                  key={item.name}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Link
                    to={item.href}
                    className={`flex items-center px-4 py-3 text-sm font-medium rounded-xl transition-all duration-300 ${
                      active
                        ? "bg-cinema-accent text-white shadow-lg shadow-cinema-accent/50"
                        : "text-white/70 hover:bg-white/10 hover:text-white"
                    }`}
                  >
                    <Icon
                      className={`mr-3 h-5 w-5 transition-transform ${
                        active ? "scale-110" : ""
                      }`}
                    />
                    {item.name}
                  </Link>
                </motion.div>
              );
            })}
          </nav>
          <div className="flex-shrink-0 border-t border-white/10 p-4">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center">
                <div className="p-2 bg-white/10 rounded-lg backdrop-blur-sm">
                  <UserCircleIcon className="h-8 w-8 text-white" />
                </div>
                <div className="ml-3">
                  <p className="text-sm font-medium text-white">Admin User</p>
                  <p className="text-xs text-white/60">Quản trị viên</p>
                </div>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="w-full flex items-center justify-center px-4 py-2 text-sm font-medium text-white/70 hover:text-white hover:bg-white/10 rounded-lg transition-all duration-200"
            >
              <ArrowRightOnRectangleIcon className="h-5 w-5 mr-2" />
              <span>Đăng xuất</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className="lg:pl-72">
        {/* Top bar */}
        <div className="sticky top-0 z-10 glass border-b border-white/20 backdrop-blur-md">
          <div className="flex h-20 items-center justify-between px-6">
            <button
              onClick={() => setSidebarOpen(true)}
              className="text-gray-700 hover:text-cinema-accent transition-colors lg:hidden"
            >
              <Bars3Icon className="h-6 w-6" />
            </button>
            <motion.h2
              className="text-xl font-bold bg-gradient-to-r from-cinema-primary to-cinema-accent bg-clip-text text-transparent"
              key={location.pathname}
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
            >
              {location.pathname === "/admin/movies"
                ? "Quản lý phim"
                : location.pathname === "/admin/showtimes"
                ? "Quản lý suất chiếu"
                : location.pathname === "/admin/revenue"
                ? "Doanh thu"
                : location.pathname === "/admin/vouchers"
                ? "Quản lý voucher"
                : location.pathname === "/admin/users"
                ? "Quản lý người dùng"
                : "Admin Panel"}
            </motion.h2>
          </div>
        </div>

        {/* Page content */}
        <main className="p-6 pb-10">
          <Routes>
            <Route path="/" element={<Navigate to="/admin/movies" replace />} />
            <Route path="movies" element={<MoviesManagement />} />
            <Route path="showtimes" element={<ShowtimeManagement />} />
            <Route path="revenue" element={<RevenueManagement />} />
            <Route path="vouchers" element={<VoucherManagement />} />
            <Route path="users" element={<UserManagement />} />
          </Routes>
        </main>
        {/* Footer removed on admin pages as requested */}
      </div>
    </div>
  );
};

export default AdminLayout;
