import React, { useEffect, useMemo, useRef, useState } from "react";
import { sendAiMessage } from "../services/aiService";

// Danh sách câu hỏi gợi ý ban đầu
const initialSuggestions = [
  "CinemaHay là gì?",
  "Làm thế nào để đặt vé?",
  "Có những phim nào đang chiếu?",
  "Website này được xây dựng bằng công nghệ gì?",
  "Có những tính năng nào trên website?",
];

// Danh sách câu hỏi tiếp theo sau khi trả lời
const followUpSuggestions = [
  "Cách thanh toán khi đặt vé?",
  "Làm sao để chọn ghế?",
  "Có hỗ trợ voucher không?",
  "Cách xem lịch sử đặt vé?",
  "Làm thế nào để đăng ký tài khoản?",
  "Thông tin về project này?",
  "Các tính năng của website?",
  "Cách tìm kiếm phim?",
  "Làm sao để xem thông tin rạp?",
  "Quy trình đặt vé như thế nào?",
];

const AIChatBox = ({ isOpen, onClose, siteContext }) => {
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content: "Xin chào! Mình là trợ lý AI của CinemaHay. Bạn cần hỗ trợ gì?",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [suggestions, setSuggestions] = useState(initialSuggestions);
  const [showSuggestions, setShowSuggestions] = useState(true);
  const endRef = useRef(null);

  // Reset khi mở lại chatbox
  useEffect(() => {
    if (isOpen) {
      if (messages.length === 1) {
        setSuggestions(initialSuggestions);
        setShowSuggestions(true);
      }
      setTimeout(
        () => endRef.current?.scrollIntoView({ behavior: "smooth" }),
        50
      );
    }
  }, [isOpen, messages.length]);

  // Ẩn suggestions khi người dùng bắt đầu gõ
  useEffect(() => {
    if (input.trim().length > 0) {
      setShowSuggestions(false);
    } else if (messages.length > 1 && !loading) {
      setShowSuggestions(true);
    }
  }, [input, messages.length, loading]);

  // Scroll xuống khi có message mới
  useEffect(() => {
    setTimeout(
      () => endRef.current?.scrollIntoView({ behavior: "smooth" }),
      100
    );
  }, [messages.length, loading]);

  const handleSend = async (question = null) => {
    const content = question || input.trim();
    if (!content || loading) return;

    const newMsgs = [...messages, { role: "user", content }];
    setMessages(newMsgs);
    setInput("");
    setShowSuggestions(false);
    setLoading(true);

    try {
      const reply = await sendAiMessage(newMsgs, siteContext);
      setMessages((prev) => [...prev, { role: "assistant", content: reply }]);
      // Sau khi trả lời, hiển thị câu hỏi tiếp theo
      setSuggestions(followUpSuggestions);
      setShowSuggestions(true);
    } catch (e) {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            (e && e.message) ||
            "Xin lỗi, hiện không trả lời được. Bạn vui lòng thử lại sau.",
        },
      ]);
      setShowSuggestions(true);
    } finally {
      setLoading(false);
    }
  };

  const handleSuggestionClick = (suggestion) => {
    handleSend(suggestion);
  };

  const handleReset = () => {
    setMessages([
      {
        role: "assistant",
        content:
          "Xin chào! Mình là trợ lý AI của CinemaHay. Bạn cần hỗ trợ gì?",
      },
    ]);
    setSuggestions(initialSuggestions);
    setShowSuggestions(true);
    setInput("");
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-end pointer-events-none">
      <div className="pointer-events-auto m-4 w-full max-w-md">
        <div className="rounded-2xl shadow-2xl border border-white/20 bg-white/90 backdrop-blur-md overflow-hidden">
          <div className="px-4 py-3 bg-gradient-to-r from-cinema-primary to-cinema-accent text-white flex items-center justify-between">
            <div className="font-bold">Trợ lý AI</div>
            <div className="flex gap-2">
              {messages.length > 1 && (
                <button
                  onClick={handleReset}
                  className="px-2 py-1 rounded-lg hover:bg-white/20 transition-colors text-sm"
                  title="Bắt đầu cuộc trò chuyện mới"
                >
                  🔄
                </button>
              )}
              <button
                onClick={onClose}
                className="px-2 py-1 rounded-lg hover:bg-white/20 transition-colors"
              >
                Đóng
              </button>
            </div>
          </div>
          <div className="h-96 overflow-y-auto p-4 space-y-3 bg-gradient-to-br from-white to-gray-50">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`max-w-[85%] px-4 py-2 rounded-2xl ${
                  m.role === "user"
                    ? "ml-auto bg-cinema-accent text-white rounded-br-none"
                    : "mr-auto bg-gray-100 text-gray-900 rounded-bl-none"
                }`}
              >
                <div className="whitespace-pre-wrap">{m.content}</div>
              </div>
            ))}
            {loading && (
              <div className="mr-auto bg-gray-100 text-gray-900 rounded-2xl rounded-bl-none px-4 py-2 inline-flex items-center gap-2">
                <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></span>
                <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce [animation-delay:0.15s]"></span>
                <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce [animation-delay:0.3s]"></span>
              </div>
            )}

            {/* Hiển thị câu hỏi gợi ý */}
            {showSuggestions && !loading && (
              <div className="space-y-2 mt-4">
                <div className="text-xs text-gray-500 font-medium mb-2">
                  💡 Câu hỏi gợi ý:
                </div>
                <div className="flex flex-wrap gap-2">
                  {suggestions.map((suggestion, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleSuggestionClick(suggestion)}
                      className="px-3 py-2 text-sm bg-white border border-cinema-accent/30 text-cinema-accent rounded-lg hover:bg-cinema-accent hover:text-white transition-colors shadow-sm"
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div ref={endRef} />
          </div>
          <div className="p-3 border-t bg-white/80 backdrop-blur">
            <div className="flex gap-2">
              <input
                type="text"
                value={input}
                onChange={(e) => {
                  setInput(e.target.value);
                  if (e.target.value.trim().length > 0) {
                    setShowSuggestions(false);
                  }
                }}
                onFocus={() => {
                  if (
                    input.trim().length === 0 &&
                    messages.length > 1 &&
                    !loading
                  ) {
                    setShowSuggestions(true);
                  }
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleSend();
                }}
                placeholder="Nhập câu hỏi của bạn..."
                className="flex-1 px-4 py-3 rounded-xl border border-gray-300 bg-white text-gray-900 placeholder-gray-600 caret-cinema-accent focus:outline-none focus:ring-2 focus:ring-cinema-accent shadow-inner dark:bg-gray-800 dark:text-white dark:placeholder-gray-300"
              />
              <button
                onClick={handleSend}
                disabled={loading}
                className={`px-5 py-3 rounded-xl font-semibold text-white ${
                  loading
                    ? "bg-gray-400"
                    : "bg-cinema-accent hover:bg-orange-600"
                }`}
              >
                Gửi
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AIChatBox;
