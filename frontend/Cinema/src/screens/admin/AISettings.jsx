import React, { useEffect, useState } from "react";
import { BASE_URL } from "../../API/API";

const AISettings = () => {
  const [apiKey, setApiKey] = useState("");
  const [hasKey, setHasKey] = useState(false);
  const [saving, setSaving] = useState(false);
  const [persist, setPersist] = useState(true);

  useEffect(() => {
    fetch(`${BASE_URL}/ai/config`)
      .then((r) => r.json())
      .then((d) => setHasKey(!!d.hasKey))
      .catch(() => {});
  }, []);

  const save = async () => {
    if (!apiKey.trim()) return;
    setSaving(true);
    try {
      const res = await fetch(`${BASE_URL}/ai/config`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ apiKey, persist }),
      });
      const data = await res.json();
      setHasKey(!!data.hasKey);
      setApiKey("");
      alert("Lưu API key thành công!");
    } catch (e) {
      alert("Lưu thất bại, vui lòng thử lại.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl shadow p-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Cấu hình OpenAI API</h2>
        <div className="mb-2 text-sm">
          <span className="text-gray-800">Trạng thái:</span>{" "}
          {hasKey ? (
            <span className="text-green-600 font-semibold">Đã cấu hình</span>
          ) : (
            <span className="text-red-600 font-semibold">Chưa cấu hình</span>
          )}
        </div>
        <div className="grid grid-cols-1 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-800 mb-1">
              API Key (sk-…)
            </label>
            <input
              type="password"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="Dán OpenAI API key tại đây"
              className="w-full px-4 py-3 rounded-xl border border-gray-300 bg-white text-gray-900 placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-cinema-accent shadow-inner"
            />
          </div>
          <label className="flex items-center gap-2 text-gray-800">
            <input
              type="checkbox"
              checked={persist}
              onChange={(e) => setPersist(e.target.checked)}
            />
            Lưu xuống file `ai.key` (an toàn cho dev; production nên dùng biến môi trường)
          </label>
          <div>
            <button
              onClick={save}
              disabled={saving || !apiKey.trim()}
              className={`px-5 py-3 rounded-xl font-semibold text-white ${
                saving || !apiKey.trim()
                  ? "bg-gray-400"
                  : "bg-cinema-accent hover:bg-orange-600"
              }`}
            >
              {saving ? "Đang lưu..." : "Lưu API key"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AISettings;


