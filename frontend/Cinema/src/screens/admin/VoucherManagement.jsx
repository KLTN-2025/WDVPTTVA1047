import React, { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { adminCreateVoucher, adminListVouchers } from "../../services/voucherService";
import { getToken } from "../../services/authService";

const VoucherManagement = () => {
  const [vouchers, setVouchers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    code: "",
    description: "",
    discountPercent: 10,
    quantity: 10,
    startAt: "",
    endAt: "",
    active: true,
  });
  const [showAdvanced, setShowAdvanced] = useState(false);
  const genCode = () =>
    `SALE${Math.floor(100000 + Math.random() * 900000)}`; // SALE + 6 số ngẫu nhiên

  const token = useMemo(() => getToken?.(), []);

  const loadData = async () => {
    setLoading(true);
    const res = await adminListVouchers(token);
    if (res.success) setVouchers(res.data);
    setLoading(false);
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    // Tự động tạo mã khi mở form lần đầu nếu trống
    setForm((f) => (f.code ? f : { ...f, code: genCode() }));
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((f) => ({
      ...f,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    const code = form.code?.trim() || genCode();
    if (!form.discountPercent || !form.quantity) return;
    const payload = {
      ...form,
      code,
      discountPercent: parseInt(form.discountPercent, 10),
      quantity: parseInt(form.quantity, 10),
      minAmount: null,
      startAt: form.startAt || null,
      endAt: form.endAt || null,
    };
    const res = await adminCreateVoucher(payload, token);
    if (res.success) {
      setForm({
        code: genCode(),
        description: "",
        discountPercent: 10,
        quantity: 10,
        startAt: "",
        endAt: "",
        active: true,
      });
      loadData();
    } else {
      alert(res.message || "Tạo voucher thất bại");
    }
  };

  return (
    <div className="space-y-8">
      <div className="bg-white rounded-2xl shadow p-6">
        <h2 className="text-2xl font-bold mb-6 text-gray-900">Tạo voucher</h2>
        <form className="space-y-5" onSubmit={handleCreate}>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-800 mb-1">
                Mã voucher
              </label>
              <div className="flex gap-2">
                <input
                  name="code"
                  value={form.code}
                  readOnly
                  placeholder="Tự động tạo (SALE + số)"
                  className="w-full px-4 py-3 rounded-xl border border-gray-300 text-gray-900 placeholder-gray-400 bg-gray-50"
                />
                <button
                  type="button"
                  onClick={() => setForm((f) => ({ ...f, code: genCode() }))}
                  className="px-4 py-3 rounded-xl border border-gray-300 text-gray-800 hover:bg-gray-100"
                >
                  Tạo lại
                </button>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-800 mb-1">
                % giảm giá
              </label>
              <input
                name="discountPercent"
                type="number"
                min={1}
                max={100}
                value={form.discountPercent}
                onChange={handleChange}
                placeholder="VD: 20"
                className="w-full px-4 py-3 rounded-xl border border-gray-300 text-gray-900 placeholder-gray-400"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-800 mb-1">
                Số lượng
              </label>
              <input
                name="quantity"
                type="number"
                min={1}
                value={form.quantity}
                onChange={handleChange}
                placeholder="VD: 10"
                className="w-full px-4 py-3 rounded-xl border border-gray-300 text-gray-900 placeholder-gray-400"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-800 mb-1">
                Mô tả (tuỳ chọn)
              </label>
              <input
                name="description"
                value={form.description}
                onChange={handleChange}
                placeholder="Mô tả ngắn về voucher"
                className="w-full px-4 py-3 rounded-xl border border-gray-300 text-gray-900 placeholder-gray-400"
              />
            </div>
          </div>

          <div className="bg-gray-50 rounded-xl p-4 border border-gray-200">
            <button
              type="button"
              onClick={() => setShowAdvanced((s) => !s)}
              className="text-sm font-medium text-cinema-accent"
            >
              {showAdvanced ? "Ẩn tuỳ chọn nâng cao" : "Hiện tuỳ chọn nâng cao"}
            </button>
            {showAdvanced && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
                <div>
                  <label className="block text-sm font-medium text-gray-800 mb-1">
                    Ngày bắt đầu hiệu lực
                  </label>
                  <input
                    name="startAt"
                    type="datetime-local"
                    value={form.startAt}
                    onChange={handleChange}
                    className="w-full px-4 py-3 rounded-xl border border-gray-300 text-gray-900"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-800 mb-1">
                    Ngày hết hạn
                  </label>
                  <input
                    name="endAt"
                    type="datetime-local"
                    value={form.endAt}
                    onChange={handleChange}
                    className="w-full px-4 py-3 rounded-xl border border-gray-300 text-gray-900"
                  />
                </div>
                <div className="flex items-end">
                  <label className="flex items-center gap-2 text-gray-800">
                    <input
                      type="checkbox"
                      name="active"
                      checked={form.active}
                      onChange={handleChange}
                    />
                    Kích hoạt ngay
                  </label>
                </div>
              </div>
            )}
          </div>

          <div>
            <button
              type="submit"
              className="px-5 py-3 rounded-xl bg-cinema-accent text-white font-semibold"
            >
              Tạo voucher
            </button>
          </div>
        </form>
      </div>

      <div className="bg-white rounded-2xl shadow p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-gray-900">Danh sách voucher</h2>
          {loading && <div className="text-gray-500 text-sm">Đang tải...</div>}
        </div>
        <div className="grid grid-cols-1 gap-3">
          {vouchers.map((v, idx) => (
            <motion.div
              key={v.voucherId || idx}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-4 rounded-xl border flex items-center justify-between bg-white"
            >
              <div>
                <div className="font-semibold text-gray-900">{v.code}</div>
                <div className="text-sm text-gray-700">
                  {v.discountPercent}% • {v.usedCount}/{v.quantity} đã dùng
                  {v.minAmount ? ` • Min ${v.minAmount}` : ""}
                </div>
              </div>
              <div className="text-sm">
                {v.active ? (
                  <span className="text-green-700 font-medium">Đang kích hoạt</span>
                ) : (
                  <span className="text-gray-400">Tắt</span>
                )}
              </div>
            </motion.div>
          ))}
          {vouchers.length === 0 && <div className="text-gray-500">Chưa có voucher</div>}
        </div>
      </div>
    </div>
  );
};

export default VoucherManagement;


