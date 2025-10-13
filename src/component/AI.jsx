import React, { useState, useEffect } from "react";
import { FaRobot, FaTimes, FaPaperPlane } from "react-icons/fa";
import "./AI.css";

function AIAssistant() {
  const [isOpen, setIsOpen] = useState(false);
  const [isChatting, setIsChatting] = useState(false);
  const [isComparing, setIsComparing] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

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
      fetch("http://103.200.20.149:5000/api/Category")
        .then((res) => res.json())
        .then(setCategories)
        .catch(console.error);

      fetch("http://103.200.20.149:5000/api/Product")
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
        `http://103.200.20.149:5000/api/Product/compare/${id1}/${id2}`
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
        "http://103.200.20.149:5000/api/ProductAnalyzer/analyze",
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

    const newMsg = { role: "user", text: input };
    setMessages((prev) => [...prev, newMsg]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("http://103.200.20.149:5000/api/Ai/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      });

      const data = await res.json();
      const aiReply =
        data?.candidates?.[0]?.content?.parts?.[0]?.text ||
        "Xin lỗi, tôi không thể xử lý yêu cầu này.";
      setMessages((prev) => [...prev, { role: "ai", text: aiReply }]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: "ai", text: "Lỗi khi gọi API, vui lòng thử lại sau." },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* 🔘 Nút tròn */}
      <div className="ai-button" onClick={() => setIsOpen(!isOpen)}>
        {isOpen ? <FaTimes size={20} /> : <FaRobot size={24} />}
      </div>

      {/* 💬 Hộp AI */}
      {isOpen && (
        <div className="ai-box shadow-lg">
          <div className="ai-header">
            <FaRobot className="me-2" /> Trợ lý AI - Recloop Mart
          </div>

          {/* Menu chính */}
          {!isChatting && !isComparing && !isAnalyzing ? (
            <div className="ai-body">
              <p>Tôi có thể giúp bạn so sánh hoặc phân tích sản phẩm bằng AI.</p>
              <button
                className="ai-btn purple"
                onClick={() => setIsComparing(true)}
              >
                🔍 So Sánh Sản Phẩm
              </button>
              <button
                className="ai-btn red"
                onClick={() => setIsAnalyzing(true)}
              >
                🧠 Phân Tích Sản Phẩm
              </button>
              <button
                className="ai-btn green"
                onClick={() => setIsChatting(true)}
              >
                💬 Chat Với AI
              </button>
            </div>
          ) : isChatting ? (
            // 💬 Chat box
            <div className="ai-chat">
              <div className="chat-messages">
                {messages.map((msg, i) => (
                  <div
                    key={i}
                    className={`chat-bubble ${
                      msg.role === "user" ? "user" : "ai"
                    }`}
                  >
                    {msg.text}
                  </div>
                ))}
                {loading && <div className="typing">AI đang trả lời...</div>}
              </div>

              <div className="chat-input">
                <input
                  type="text"
                  placeholder="Nhập tin nhắn..."
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSend()}
                />
                <button onClick={handleSend} disabled={loading}>
                  <FaPaperPlane />
                </button>
              </div>
            </div>
          ) : isComparing ? (
            // 🔍 Modal So sánh
            <div className="compare-modal">
              <h4>🔍 So sánh sản phẩm cùng danh mục</h4>
              <button
                className="ai-btn small"
                onClick={() => {
                  setIsComparing(false);
                  setSelectedProducts([]);
                  setCompareResult("");
                }}
              >
                ← Quay lại
              </button>

              <select
                className="ai-select"
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
              >
                <option value="">-- Chọn danh mục --</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.name}>
                    {c.name} ({c.productCount})
                  </option>
                ))}
              </select>

              {selectedCategory && (
                <div className="product-grid">
                  {filteredProducts.map((p) => (
                    <div
                      key={p.id}
                      className={`product-card ${
                        selectedProducts.find((sp) => sp.id === p.id)
                          ? "selected"
                          : ""
                      }`}
                      onClick={() => toggleProductSelect(p, "compare")}
                    >
                      <img src={p.imageUrls?.[0]} alt={p.title} />
                      <p className="product-title">{p.title}</p>
                      <small>{p.price.toLocaleString()} VND</small>
                    </div>
                  ))}
                </div>
              )}

              <button
                className="ai-btn purple mt-3"
                onClick={handleCompare}
                disabled={loading}
              >
                So Sánh Ngay
              </button>

              {loading && <p>Đang xử lý so sánh AI...</p>}
              {compareResult && (
                <div className="compare-result">
                  <h5>Kết quả AI:</h5>
                  <div className="compare-text">{compareResult}</div>
                </div>
              )}
            </div>
          ) : (
            // 🧠 Modal Phân tích
            <div className="compare-modal">
              <h4>🧠 Phân Tích Sản Phẩm Bằng AI</h4>
              <button
                className="ai-btn small"
                onClick={() => {
                  setIsAnalyzing(false);
                  setSelectedProducts([]);
                  setAnalyzeResult("");
                }}
              >
                ← Quay lại
              </button>

              <select
                className="ai-select"
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
              >
                <option value="">-- Chọn danh mục --</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.name}>
                    {c.name} ({c.productCount})
                  </option>
                ))}
              </select>

              {selectedCategory && (
                <div className="product-grid">
                  {filteredProducts.map((p) => (
                    <div
                      key={p.id}
                      className={`product-card ${
                        selectedProducts.find((sp) => sp.id === p.id)
                          ? "selected"
                          : ""
                      }`}
                      onClick={() => toggleProductSelect(p, "analyze")}
                    >
                      <img src={p.imageUrls?.[0]} alt={p.title} />
                      <p className="product-title">{p.title}</p>
                      <small>{p.price.toLocaleString()} VND</small>
                    </div>
                  ))}
                </div>
              )}

              <button
                className="ai-btn red mt-3"
                onClick={handleAnalyze}
                disabled={loading}
              >
                Phân Tích Ngay
              </button>

              {loading && <p>Đang xử lý phân tích AI...</p>}
              {analyzeResult && (
                <div className="compare-result">
                  <h5>Kết quả Phân Tích:</h5>
                  <div className="compare-text">{analyzeResult}</div>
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
