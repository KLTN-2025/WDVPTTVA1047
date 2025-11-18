import { Routes, Route, Navigate } from "react-router-dom";
import Authentication from "../screens/auth/Authentication";
import Home from "../screens/home/Home";
import MovieDetail from "../screens/detailMovie/MovieDetail";
import PaymentConfirm from "../screens/payment/PaymentConfirm";
import PaymentSuccess from "../screens/payment/PaymentSuccess";
import PaymentCancel from "../screens/payment/PaymentCancel";
import Profile from "../screens/profile/Profile";
import BookingHistory from "../screens/profile/BookingHistory";
import Cinemas from "../screens/cinemas/Cinemas";
import ProtectedRoute from "../components/ProtectedRoute";
import AdminProtectedRoute from "../components/AdminProtectedRoute";
import Layout from "../components/Layout";
import AdminLayout from "../screens/admin/AdminLayout";

const AppRoutes = () => (
  <Routes>
    {/* Authentication Route - No Header */}
    <Route path="/auth" element={<Authentication />} />

    {/* Admin Routes - Protected by AdminProtectedRoute */}
    <Route path="/admin" element={<Navigate to="/admin/movies" replace />} />
    <Route
      path="/admin/*"
      element={
        <AdminProtectedRoute>
          <AdminLayout />
        </AdminProtectedRoute>
      }
    />

    {/* Public Routes with Header */}
    <Route
      path="/"
      element={
        <Layout>
          <Home />
        </Layout>
      }
    />

    {/* Movie Detail Route - Public */}
    <Route
      path="/detail-movie/:id"
      element={
        <Layout>
          <MovieDetail />
        </Layout>
      }
    />

    {/* Payment Routes - No Header */}
    <Route path="/payment/confirm" element={<PaymentConfirm />} />
    <Route path="/payment/success" element={<PaymentSuccess />} />
    <Route path="/payment/cancel" element={<PaymentCancel />} />

    {/* Protected Routes with Header */}
    <Route
      path="/movies"
      element={
        <Layout>
          <ProtectedRoute>
            <Home />
          </ProtectedRoute>
        </Layout>
      }
    />
    <Route
      path="/cinemas"
      element={
        <Layout>
          <Cinemas />
        </Layout>
      }
    />
    <Route
      path="/profile"
      element={
        <Layout>
          <ProtectedRoute>
            <Profile />
          </ProtectedRoute>
        </Layout>
      }
    />
    <Route
      path="/bookings"
      element={
        <Layout>
          <ProtectedRoute>
            <BookingHistory />
          </ProtectedRoute>
        </Layout>
      }
    />

    {/* Catch all route */}
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes>
);

export default AppRoutes;
