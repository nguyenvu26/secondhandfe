import React, { useState, useEffect, useRef } from "react";
import { FaRobot, FaTimes, FaPaperPlane, FaArrowLeft, FaUser, FaCopy, FaRedo, FaBalanceScale, FaChartLine, FaCheckCircle, FaSearch, FaFilter } from "react-icons/fa";
import "./AI.css";

function AIAssistant() {
  const [isOpen, setIsOpen] = useState(false);
  const [isChatting, setIsChatting] = useState(false);
  const [isComparing, setIsComparing] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);
  const chatContainerRef = useRef(null);

  // Dữ liệu chung
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("");
  const [selectedProducts, setSelectedProducts] = useState([]);
  const [compareResult, setCompareResult] = useState("");
  const [analyzeResult, setAnalyzeResult] = useState("");

  // 🟣 Load category & product khi mở modal
  useEffect(() => {
    if (isComparing || isAnalyzing) {
      fetch("https://api.recloopmart.com/api/Category")
        .then((res) => res.json())
        .then(setCategories)
        .catch(console.error);

      fetch("https://api.recloopmart.com/api/Product")
        .then((res) => res.json())
        .then(setProducts)
        .catch(console.error);
    }
  }, [isComparing, isAnalyzing]);

  // 🟡 Lọc sản phẩm theo category
  const filteredProducts = selectedCategory
    ? products.filter((p) => p.categoryName === selectedCategory)
    : [];

  // 🟢 Chọn sản phẩm
  const toggleProductSelect = (product, mode) => {
    if (mode === "compare") {
      const sameCategory = product.categoryName;
      if (selectedProducts.length === 0) {
        setSelectedProducts([product]);
        return;
      }
      if (
        selectedProducts.length === 1 &&
        selectedProducts[0].categoryName !== sameCategory
      ) {
        alert("⚠️ Hai sản phẩm phải cùng danh mục!");
        return;
      }
      setSelectedProducts((prev) => {
        if (prev.find((p) => p.id === product.id))
          return prev.filter((p) => p.id !== product.id);
        if (prev.length >= 2) return prev;
        return [...prev, product];
      });
    } else if (mode === "analyze") {
      // Chỉ cho phép chọn 1 sản phẩm
      setSelectedProducts((prev) =>
        prev.find((p) => p.id === product.id) ? [] : [product]
      );
    }
  };

  // 🔵 So sánh sản phẩm
  const handleCompare = async () => {
    if (selectedProducts.length !== 2) {
      alert("Vui lòng chọn đúng 2 sản phẩm để so sánh!");
      return;
    }

    setLoading(true);
    setCompareResult("");

    try {
      const id1 = selectedProducts[0].id;
      const id2 = selectedProducts[1].id;
      const res = await fetch(
        `https://api.recloopmart.com/api/Product/compare/${id1}/${id2}`
      );
      const data = await res.json();

      let text =
        data?.candidates?.[0]?.content?.parts?.[0]?.text ||
        data?.result ||
        "";

      text = text
        .replace(/\\n/g, "\n")
        .replace(/\\"/g, '"')
        .replace(/\\t/g, " ")
        .replace(/\s{3,}/g, " ");

      if (!text.trim()) text = "Không có dữ liệu so sánh từ AI.";
      setCompareResult(text);
    } catch {
      setCompareResult("Lỗi khi gọi API so sánh, vui lòng thử lại.");
    } finally {
      setLoading(false);
    }
  };

  // 🧠 Phân tích sản phẩm
  const handleAnalyze = async () => {
    if (selectedProducts.length !== 1) {
      alert("Vui lòng chọn 1 sản phẩm để phân tích!");
      return;
    }

    setLoading(true);
    setAnalyzeResult("");

    try {
      const id = selectedProducts[0].id;
      const res = await fetch(
        "https://api.recloopmart.com/api/ProductAnalyzer/analyze",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ productId: id }),
        }
      );
      const data = await res.json();

      let text =
        data?.candidates?.[0]?.content?.parts?.[0]?.text ||
        data?.result ||
        "";

      text = text
        .replace(/\\n/g, "\n")
        .replace(/\\"/g, '"')
        .replace(/\\t/g, " ")
        .replace(/\s{3,}/g, " ");

      if (!text.trim()) text = "Không có dữ liệu phân tích từ AI.";
      setAnalyzeResult(text);
    } catch {
      setAnalyzeResult("Lỗi khi gọi API phân tích, vui lòng thử lại.");
    } finally {
      setLoading(false);
    }
  };

  // 💬 Chat AI
  const handleSend = async () => {
    if (!input.trim()) return;

    const timestamp = new Date().toLocaleTimeString('vi-VN', {
      hour: '2-digit',
      minute: '2-digit'
    });
    const newMsg = {
      role: "user",
      text: input,
      timestamp,
      status: 'sent'
    };
    setMessages((prev) => [...prev, newMsg]);
    setInput("");
    setLoading(true);

    // Auto-scroll to bottom
    setTimeout(() => {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, 100);

    try {
      const res = await fetch("https://api.recloopmart.com/api/Ai/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      });

      const data = await res.json();
      const aiReply =
        data?.candidates?.[0]?.content?.parts?.[0]?.text ||
        "Xin lỗi, tôi không thể xử lý yêu cầu này.";

      const aiTimestamp = new Date().toLocaleTimeString('vi-VN', {
        hour: '2-digit',
        minute: '2-digit'
      });
      setMessages((prev) => [...prev, {
        role: "ai",
        text: aiReply,
        timestamp: aiTimestamp,
        status: 'received'
      }]);

      // Auto-scroll after AI response
      setTimeout(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
      }, 100);
    } catch {
      const errorTimestamp = new Date().toLocaleTimeString('vi-VN', {
        hour: '2-digit',
        minute: '2-digit'
      });
      setMessages((prev) => [
        ...prev,
        {
          role: "ai",
          text: "Lỗi khi gọi API, vui lòng thử lại sau.",
          timestamp: errorTimestamp,
          status: 'error'
        },
      ]);
      setTimeout(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
      }, 100);
    } finally {
      setLoading(false);
    }
  };

  // Copy message to clipboard
  const copyMessage = (text) => {
    navigator.clipboard.writeText(text);
    // Could add toast notification here
  };

  // Retry failed message
  const retryMessage = (index) => {
    const messageToRetry = messages[index];
    if (messageToRetry.role === 'user') {
      setInput(messageToRetry.text);
    }
  };

  // Clear chat
  const clearChat = () => {
    setMessages([]);
  };

  return (
    <>
      {/* 🔘 Nút tròn */}
      <button
        className="ai-button"
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
        aria-label={isOpen ? "Đóng trợ lý AI" : "Mở trợ lý AI"}
        type="button"
      >
        {isOpen ? <FaTimes size={20} aria-hidden="true" /> : <FaRobot size={24} aria-hidden="true" />}
      </button>

      {/* 💬 Hộp AI */}
      {isOpen && (
        <div className="ai-box shadow-lg" role="dialog" aria-modal="true" aria-labelledby="ai-header">
          <header id="ai-header" className="ai-header">
            <FaRobot className="me-2" aria-hidden="true" /> Trợ lý AI - Recloop Mart
          </header>

          {/* Menu chính */}
          {!isChatting && !isComparing && !isAnalyzing ? (
            <div className="ai-body">
              <p>Tôi có thể giúp bạn so sánh hoặc phân tích sản phẩm bằng AI.</p>
              <button
                className="ai-btn purple"
                onClick={() => setIsComparing(true)}
                type="button"
                aria-label="Mở chế độ so sánh sản phẩm"
              >
                🔍 So Sánh Sản Phẩm
              </button>
              <button
                className="ai-btn red"
                onClick={() => setIsAnalyzing(true)}
                type="button"
                aria-label="Mở chế độ phân tích sản phẩm"
              >
                🧠 Phân Tích Sản Phẩm
              </button>
              <button
                className="ai-btn green"
                onClick={() => setIsChatting(true)}
                type="button"
                aria-label="Mở chế độ chat với AI"
              >
                💬 Chat Với AI
              </button>
            </div>
          ) : isChatting ? (
            // 💬 Chat box
            <div className="ai-chat">
              {/* Chat Header with Back Button */}
              <div className="ai-chat-header">
                <button
                  className="ai-chat-back-btn"
                  onClick={() => setIsChatting(false)}
                  type="button"
                  aria-label="Quay lại menu chính"
                >
                  <FaArrowLeft aria-hidden="true" />
                  <span>Quay lại</span>
                </button>
                <div className="ai-chat-title">
                  <FaRobot aria-hidden="true" />
                  <span>Chat với AI</span>
                </div>
                {messages.length > 0 && (
                  <button
                    className="ai-chat-clear-btn"
                    onClick={clearChat}
                    type="button"
                    aria-label="Xóa lịch sử trò chuyện"
                    title="Xóa tất cả tin nhắn"
                  >
                    🗑️
                  </button>
                )}
              </div>

              <div className="ai-chat-messages" ref={chatContainerRef}>
                {messages.length === 0 && !loading && (
                  <div className="ai-chat-welcome">
                    <FaRobot size={48} />
                    <h3>Xin chào! Tôi có thể giúp gì cho bạn?</h3>
                    <p>Hỏi tôi về sản phẩm, giá cả, hoặc bất kỳ điều gì liên quan đến Recloop Mart.</p>
                  </div>
                )}

                {messages.map((msg, i) => (
                  <div
                    key={i}
                    className={`ai-chat-message-wrapper ${msg.role}`}
                  >
                    <div className={`ai-chat-message ${msg.role}`}>
                      <div className="ai-message-avatar">
                        {msg.role === "user" ? (
                          <FaUser aria-hidden="true" />
                        ) : (
                          <FaRobot aria-hidden="true" />
                        )}
                      </div>
                      <div className="ai-message-content">
                        <div className="ai-message-text">{msg.text}</div>
                        <div className="ai-message-meta">
                          <span className="ai-message-time">{msg.timestamp}</span>
                          <div className="ai-message-actions">
                            <button
                              onClick={() => copyMessage(msg.text)}
                              className="ai-message-action-btn"
                              aria-label="Sao chép tin nhắn"
                              title="Sao chép"
                            >
                              <FaCopy size={12} />
                            </button>
                            {msg.role === 'user' && (
                              <button
                                onClick={() => retryMessage(i)}
                                className="ai-message-action-btn"
                                aria-label="Gửi lại tin nhắn"
                                title="Gửi lại"
                              >
                                <FaRedo size={12} />
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}

                {loading && (
                  <div className="ai-chat-message-wrapper ai">
                    <div className="ai-chat-message ai">
                      <div className="ai-message-avatar">
                        <FaRobot aria-hidden="true" />
                      </div>
                      <div className="ai-message-content">
                        <div className="ai-typing-indicator">
                          <span></span>
                          <span></span>
                          <span></span>
                          <div className="ai-typing-text">AI đang trả lời...</div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                <div ref={messagesEndRef} />
              </div>

              <div className="ai-chat-input">
                <textarea
                  placeholder="Nhập tin nhắn..."
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      handleSend();
                    }
                  }}
                  aria-label="Nhập tin nhắn cho AI"
                  disabled={loading}
                  rows={1}
                  style={{ minHeight: '44px', maxHeight: '120px' }}
                />
                <button
                  onClick={handleSend}
                  disabled={loading || !input.trim()}
                  type="button"
                  aria-label={loading ? "Đang gửi tin nhắn" : "Gửi tin nhắn"}
                  className={input.trim() ? 'active' : ''}
                >
                  <FaPaperPlane aria-hidden="true" />
                </button>
              </div>
            </div>
          ) : isComparing ? (
            // 🔍 Modal So sánh
            <div className="ai-section">
              {/* Header with Back Button */}
              <div className="section-header">
                <button
                  className="section-back-btn"
                  onClick={() => {
                    setIsComparing(false);
                    setSelectedProducts([]);
                    setCompareResult("");
                  }}
                  type="button"
                  aria-label="Quay lại menu chính"
                >
                  <FaArrowLeft aria-hidden="true" />
                  <span>Quay lại</span>
                </button>
                <div className="section-title">
                  <FaBalanceScale aria-hidden="true" />
                  <span>So sánh sản phẩm</span>
                </div>
              </div>

              {/* Selection Progress */}
              <div className="selection-progress">
                <div className="progress-bar">
                  <div
                    className="progress-fill"
                    style={{ width: `${(selectedProducts.length / 2) * 100}%` }}
                  ></div>
                </div>
                <div className="progress-text">
                  <FaCheckCircle aria-hidden="true" />
                  <span>{selectedProducts.length}/2 sản phẩm đã chọn</span>
                </div>
              </div>

              {/* Category Selection */}
              <div className="category-section">
                <label className="section-label">
                  <FaFilter aria-hidden="true" />
                  Chọn danh mục sản phẩm
                </label>
                <select
                  className="ai-select enhanced"
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  aria-label="Chọn danh mục sản phẩm để so sánh"
                >
                  <option value="">-- Chọn danh mục --</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.name}>
                      {c.name} ({c.productCount} sản phẩm)
                    </option>
                  ))}
                </select>
              </div>

              {/* Product Selection */}
              {selectedCategory && (
                <div className="product-selection">
                  <label className="section-label">
                    <FaSearch aria-hidden="true" />
                    Chọn 2 sản phẩm để so sánh
                  </label>
                  {filteredProducts.length > 0 ? (
                    <div className="product-grid enhanced">
                      {filteredProducts.map((p) => (
                        <div
                          key={p.id}
                          className={`product-card enhanced ${
                            selectedProducts.find((sp) => sp.id === p.id)
                              ? "selected"
                              : ""
                          }`}
                          onClick={() => toggleProductSelect(p, "compare")}
                          role="button"
                          tabIndex={0}
                          aria-label={`Chọn sản phẩm ${p.title} để so sánh, giá ${p.price.toLocaleString()} VND`}
                          aria-pressed={selectedProducts.find((sp) => sp.id === p.id) ? true : false}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              toggleProductSelect(p, "compare");
                            }
                          }}
                        >
                          <div className="product-image">
                            <img src={p.imageUrls?.[0]} alt={p.title} />
                            {selectedProducts.find((sp) => sp.id === p.id) && (
                              <div className="selection-indicator">
                                <FaCheckCircle aria-hidden="true" />
                              </div>
                            )}
                          </div>
                          <div className="product-info">
                            <h4 className="product-title">{p.title}</h4>
                            <div className="product-price">{p.price.toLocaleString()} VND</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="empty-state">
                      <FaSearch size={48} />
                      <h3>Không có sản phẩm</h3>
                      <p>Danh mục này chưa có sản phẩm nào để so sánh.</p>
                    </div>
                  )}
                </div>
              )}

              {/* Action Button */}
              <div className="action-section">
                <button
                  className="ai-btn primary large"
                  onClick={handleCompare}
                  disabled={loading || selectedProducts.length !== 2}
                  type="button"
                  aria-label={loading ? "Đang xử lý so sánh" : "Bắt đầu so sánh sản phẩm đã chọn"}
                >
                  <FaBalanceScale aria-hidden="true" />
                  {loading ? "Đang phân tích..." : "So sánh ngay"}
                </button>
              </div>

              {/* Loading State */}
              {loading && (
                <div className="loading-state">
                  <div className="loading-spinner"></div>
                  <p>AI đang phân tích và so sánh sản phẩm...</p>
                  <div className="loading-progress">
                    <div className="progress-fill animate"></div>
                  </div>
                </div>
              )}

              {/* Results */}
              {compareResult && (
                <div className="results-section">
                  <div className="results-header">
                    <FaChartLine aria-hidden="true" />
                    <h3>Kết quả so sánh AI</h3>
                    <button
                      className="copy-result-btn"
                      onClick={() => navigator.clipboard.writeText(compareResult)}
                      aria-label="Sao chép kết quả"
                      title="Sao chép"
                    >
                      <FaCopy aria-hidden="true" />
                    </button>
                  </div>
                  <div className="compare-result enhanced">
                    <div className="result-content">{compareResult}</div>
                  </div>
                </div>
              )}
            </div>
          ) : (
            // 🧠 Modal Phân tích
            <div className="ai-section">
              {/* Header with Back Button */}
              <div className="section-header">
                <button
                  className="section-back-btn"
                  onClick={() => {
                    setIsAnalyzing(false);
                    setSelectedProducts([]);
                    setAnalyzeResult("");
                  }}
                  type="button"
                  aria-label="Quay lại menu chính"
                >
                  <FaArrowLeft aria-hidden="true" />
                  <span>Quay lại</span>
                </button>
                <div className="section-title">
                  <FaChartLine aria-hidden="true" />
                  <span>Phân tích sản phẩm</span>
                </div>
              </div>

              {/* Selection Progress */}
              <div className="selection-progress">
                <div className="progress-bar">
                  <div
                    className="progress-fill"
                    style={{ width: `${(selectedProducts.length / 1) * 100}%` }}
                  ></div>
                </div>
                <div className="progress-text">
                  <FaCheckCircle aria-hidden="true" />
                  <span>{selectedProducts.length}/1 sản phẩm đã chọn</span>
                </div>
              </div>

              {/* Category Selection */}
              <div className="category-section">
                <label className="section-label">
                  <FaFilter aria-hidden="true" />
                  Chọn danh mục sản phẩm
                </label>
                <select
                  className="ai-select enhanced"
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  aria-label="Chọn danh mục sản phẩm để phân tích"
                >
                  <option value="">-- Chọn danh mục --</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.name}>
                      {c.name} ({c.productCount} sản phẩm)
                    </option>
                  ))}
                </select>
              </div>

              {/* Product Selection */}
              {selectedCategory && (
                <div className="product-selection">
                  <label className="section-label">
                    <FaSearch aria-hidden="true" />
                    Chọn 1 sản phẩm để phân tích
                  </label>
                  {filteredProducts.length > 0 ? (
                    <div className="product-grid enhanced">
                      {filteredProducts.map((p) => (
                        <div
                          key={p.id}
                          className={`product-card enhanced ${
                            selectedProducts.find((sp) => sp.id === p.id)
                              ? "selected"
                              : ""
                          }`}
                          onClick={() => toggleProductSelect(p, "analyze")}
                          role="button"
                          tabIndex={0}
                          aria-label={`Chọn sản phẩm ${p.title} để phân tích, giá ${p.price.toLocaleString()} VND`}
                          aria-pressed={selectedProducts.find((sp) => sp.id === p.id) ? true : false}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              toggleProductSelect(p, "analyze");
                            }
                          }}
                        >
                          <div className="product-image">
                            <img src={p.imageUrls?.[0]} alt={p.title} />
                            {selectedProducts.find((sp) => sp.id === p.id) && (
                              <div className="selection-indicator">
                                <FaCheckCircle aria-hidden="true" />
                              </div>
                            )}
                          </div>
                          <div className="product-info">
                            <h4 className="product-title">{p.title}</h4>
                            <div className="product-price">{p.price.toLocaleString()} VND</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="empty-state">
                      <FaSearch size={48} />
                      <h3>Không có sản phẩm</h3>
                      <p>Danh mục này chưa có sản phẩm nào để phân tích.</p>
                    </div>
                  )}
                </div>
              )}

              {/* Action Button */}
              <div className="action-section">
                <button
                  className="ai-btn secondary large"
                  onClick={handleAnalyze}
                  disabled={loading || selectedProducts.length !== 1}
                  type="button"
                  aria-label={loading ? "Đang xử lý phân tích" : "Bắt đầu phân tích sản phẩm đã chọn"}
                >
                  <FaChartLine aria-hidden="true" />
                  {loading ? "Đang phân tích..." : "Phân tích ngay"}
                </button>
              </div>

              {/* Loading State */}
              {loading && (
                <div className="loading-state">
                  <div className="loading-spinner"></div>
                  <p>AI đang phân tích sản phẩm chi tiết...</p>
                  <div className="loading-progress">
                    <div className="progress-fill animate"></div>
                  </div>
                </div>
              )}

              {/* Results */}
              {analyzeResult && (
                <div className="results-section">
                  <div className="results-header">
                    <FaChartLine aria-hidden="true" />
                    <h3>Kết quả phân tích AI</h3>
                    <button
                      className="copy-result-btn"
                      onClick={() => navigator.clipboard.writeText(analyzeResult)}
                      aria-label="Sao chép kết quả"
                      title="Sao chép"
                    >
                      <FaCopy aria-hidden="true" />
                    </button>
                  </div>
                  <div className="compare-result enhanced">
                    <div className="result-content">{analyzeResult}</div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </>
  );
}

export default AIAssistant;
