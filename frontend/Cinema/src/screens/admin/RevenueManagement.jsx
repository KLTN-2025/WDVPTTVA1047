import React, { useState, useEffect } from "react";
import {
  ChartBarIcon,
  CalendarIcon,
  CurrencyDollarIcon,
  ArrowUpIcon,
  ArrowDownIcon,
  EyeIcon,
} from "@heroicons/react/24/outline";
import {
  getRevenueOverview,
  getRevenueChart,
  getTopMoviesRevenue,
  getRevenueByRoom,
  exportRevenueExcel,
} from "../../services/adminService";
import toast from "react-hot-toast";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
} from "chart.js";
import { Bar, Line } from "react-chartjs-2";

// Đăng ký các components của Chart.js
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
);

const RevenueManagement = () => {
  const [selectedPeriod, setSelectedPeriod] = useState("tháng");
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [overview, setOverview] = useState(null);
  const [chartData, setChartData] = useState([]);
  const [topMovies, setTopMovies] = useState([]);

  useEffect(() => {
    loadRevenueData();
  }, [selectedPeriod, selectedYear]);

  const loadRevenueData = async () => {
    setLoading(true);
    try {
      const [overviewRes, chartRes, topMoviesRes] = await Promise.all([
        getRevenueOverview(selectedYear),
        getRevenueChart(selectedPeriod, selectedYear),
        getTopMoviesRevenue(selectedYear, 5),
      ]);

      if (overviewRes.success) {
        setOverview(overviewRes.data);
      } else {
        toast.error(
          overviewRes.message || "Không lấy được tổng quan doanh thu"
        );
      }

      if (chartRes.success) {
        setChartData(chartRes.data || []);
      } else {
        toast.error(chartRes.message || "Không lấy được dữ liệu biểu đồ");
      }

      if (topMoviesRes.success) {
        setTopMovies(topMoviesRes.data || []);
      } else {
        toast.error(topMoviesRes.message || "Không lấy được top phim");
      }
    } catch (error) {
      console.error("Error loading revenue data:", error);
      toast.error("Có lỗi xảy ra khi tải dữ liệu doanh thu");
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount) => {
    if (!amount) return "0 ₫";
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
    }).format(amount);
  };

  const handleExportExcel = async () => {
    try {
      setExporting(true);
      const result = await exportRevenueExcel(selectedYear);
      if (result.success) {
        toast.success("Xuất file Excel thành công!");
      } else {
        toast.error(result.message || "Xuất file Excel thất bại");
      }
    } catch (error) {
      console.error("Error exporting Excel:", error);
      toast.error("Có lỗi xảy ra khi xuất file Excel");
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Doanh thu</h1>
          <p className="text-gray-600">
            Theo dõi và phân tích doanh thu rạp chiếu phim
          </p>
        </div>
        <div className="flex space-x-4">
          <select
            value={selectedYear}
            onChange={(e) => setSelectedYear(parseInt(e.target.value))}
            className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white text-gray-900"
          >
            <option value="2025" className="text-gray-900">
              2025
            </option>
            <option value="2024" className="text-gray-900">
              2024
            </option>
            <option value="2023" className="text-gray-900">
              2023
            </option>
            <option value="2022" className="text-gray-900">
              2022
            </option>
          </select>
          <select
            value={selectedPeriod}
            onChange={(e) => setSelectedPeriod(e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white text-gray-900"
          >
            <option value="tháng" className="text-gray-900">
              Theo tháng
            </option>
            <option value="ngày" className="text-gray-900">
              Theo ngày
            </option>
          </select>
          <button
            onClick={handleExportExcel}
            disabled={loading || exporting}
            className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {exporting ? (
              <>
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                <span>Đang xuất...</span>
              </>
            ) : (
              <>
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                  />
                </svg>
                <span>Xuất Excel</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Revenue Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center">
            <div className="p-2 bg-blue-100 rounded-lg">
              <CurrencyDollarIcon className="h-6 w-6 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">
                Tổng doanh thu
              </p>
              <p className="text-2xl font-bold text-gray-900">
                {loading
                  ? "Đang tải..."
                  : formatCurrency(overview?.totalRevenue)}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center">
            <div className="p-2 bg-green-100 rounded-lg">
              <ChartBarIcon className="h-6 w-6 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Tổng vé bán</p>
              <p className="text-2xl font-bold text-gray-900">
                {loading
                  ? "Đang tải..."
                  : (overview?.totalTickets || 0).toLocaleString()}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center">
            <div className="p-2 bg-purple-100 rounded-lg">
              <CalendarIcon className="h-6 w-6 text-purple-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Số phim chiếu</p>
              <p className="text-2xl font-bold text-gray-900">
                {loading ? "Đang tải..." : overview?.totalMovies || 0}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center">
            <div className="p-2 bg-orange-100 rounded-lg">
              {(overview?.growthRate || 0) >= 0 ? (
                <ArrowUpIcon className="h-6 w-6 text-orange-600" />
              ) : (
                <ArrowDownIcon className="h-6 w-6 text-red-600" />
              )}
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Tăng trưởng</p>
              <p
                className={`text-2xl font-bold ${
                  (overview?.growthRate || 0) >= 0
                    ? "text-green-600"
                    : "text-red-600"
                }`}
              >
                {loading
                  ? "Đang tải..."
                  : ((overview?.growthRate || 0) >= 0 ? "+" : "") +
                    (overview?.growthRate || 0).toFixed(1) +
                    "%"}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Revenue Chart Placeholder */}
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Biểu đồ doanh thu{" "}
            {selectedPeriod === "tháng" ? "theo tháng" : "theo ngày"}
          </h3>
          <div className="h-96">
            {loading ? (
              <div className="h-full flex items-center justify-center">
                <div className="text-center">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-2"></div>
                  <p className="text-gray-500">Đang tải dữ liệu...</p>
                </div>
              </div>
            ) : chartData.length === 0 ? (
              <div className="h-full flex items-center justify-center">
                <div className="text-center">
                  <ChartBarIcon className="h-12 w-12 text-gray-400 mx-auto mb-2" />
                  <p className="text-gray-500">Không có dữ liệu</p>
                </div>
              </div>
            ) : (
              <Bar
                data={{
                  labels: chartData.map((item) => item.period),
                  datasets: [
                    {
                      label: "Doanh thu (VND)",
                      data: chartData.map((item) =>
                        parseFloat(item.revenue || 0)
                      ),
                      backgroundColor: "rgba(59, 130, 246, 0.5)",
                      borderColor: "rgba(59, 130, 246, 1)",
                      borderWidth: 2,
                      borderRadius: 4,
                    },
                    {
                      label: "Số vé bán",
                      data: chartData.map((item) => item.tickets || 0),
                      backgroundColor: "rgba(34, 197, 94, 0.5)",
                      borderColor: "rgba(34, 197, 94, 1)",
                      borderWidth: 2,
                      borderRadius: 4,
                      yAxisID: "y1",
                    },
                  ],
                }}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: {
                    legend: {
                      position: "top",
                      labels: {
                        color: "#374151",
                        font: {
                          size: 12,
                        },
                        padding: 15,
                      },
                    },
                    title: {
                      display: false,
                    },
                    tooltip: {
                      backgroundColor: "rgba(0, 0, 0, 0.8)",
                      padding: 12,
                      titleFont: {
                        size: 14,
                      },
                      bodyFont: {
                        size: 13,
                      },
                      callbacks: {
                        label: function (context) {
                          if (context.datasetIndex === 0) {
                            // Doanh thu
                            return `Doanh thu: ${formatCurrency(
                              context.parsed.y
                            )}`;
                          } else {
                            // Số vé
                            return `Số vé: ${context.parsed.y.toLocaleString()} vé`;
                          }
                        },
                      },
                    },
                  },
                  scales: {
                    x: {
                      grid: {
                        display: false,
                      },
                      ticks: {
                        color: "#6B7280",
                        font: {
                          size: 11,
                        },
                        maxRotation: selectedPeriod === "tháng" ? 0 : 45,
                        minRotation: selectedPeriod === "tháng" ? 0 : 45,
                      },
                    },
                    y: {
                      type: "linear",
                      display: true,
                      position: "left",
                      title: {
                        display: true,
                        text: "Doanh thu (VND)",
                        color: "#6B7280",
                        font: {
                          size: 12,
                        },
                      },
                      ticks: {
                        color: "#6B7280",
                        font: {
                          size: 11,
                        },
                        callback: function (value) {
                          if (value >= 1000000) {
                            return (value / 1000000).toFixed(1) + "M";
                          } else if (value >= 1000) {
                            return (value / 1000).toFixed(0) + "K";
                          }
                          return value;
                        },
                      },
                      grid: {
                        color: "rgba(229, 231, 235, 0.5)",
                      },
                    },
                    y1: {
                      type: "linear",
                      display: true,
                      position: "right",
                      title: {
                        display: true,
                        text: "Số vé bán",
                        color: "#6B7280",
                        font: {
                          size: 12,
                        },
                      },
                      ticks: {
                        color: "#6B7280",
                        font: {
                          size: 11,
                        },
                      },
                      grid: {
                        drawOnChartArea: false,
                      },
                    },
                  },
                }}
              />
            )}
          </div>
        </div>

        {/* Top Movies Revenue */}
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Top phim doanh thu cao
          </h3>
          <div className="space-y-4">
            {loading ? (
              <div className="text-center py-4">
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600 mx-auto"></div>
                <p className="text-sm text-gray-500 mt-2">Đang tải...</p>
              </div>
            ) : topMovies.length === 0 ? (
              <p className="text-sm text-gray-500 text-center py-4">
                Không có dữ liệu
              </p>
            ) : (
              topMovies.map((movie, index) => (
                <div
                  key={movie.movieId || index}
                  className="flex items-center justify-between"
                >
                  <div className="flex items-center space-x-3">
                    <div className="flex-shrink-0 w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                      <span className="text-sm font-medium text-blue-600">
                        #{index + 1}
                      </span>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-900">
                        {movie.movieName}
                      </p>
                      <p className="text-xs text-gray-500">
                        {(movie.tickets || 0).toLocaleString()} vé
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium text-gray-900">
                      {formatCurrency(movie.revenue)}
                    </p>
                    <p className="text-xs text-gray-500">
                      {(movie.percentage || 0).toFixed(1)}%
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default RevenueManagement;
