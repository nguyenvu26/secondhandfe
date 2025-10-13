import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";
import "./ProductDetail.css";

export default function ProductDetail() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [selectedImage, setSelectedImage] = useState("");
  const [reviews, setReviews] = useState([]);
  const [newReview, setNewReview] = useState({ name: "", rating: 0, content: "" });
  const [loading, setLoading] = useState(false);

  const API_BASE = "http://103.200.20.149:5000/api";

  // === FETCH PRODUCT ===
  useEffect(() => {
    axios
      .get(`${API_BASE}/Product/${id}`)
      .then((res) => {
        setProduct(res.data);
        setSelectedImage(res.data.imageUrls?.[0] || "");
      })
      .catch((err) => console.error("Product load error:", err));
  }, [id]);

  // === FETCH REVIEWS ===
  useEffect(() => {
    axios
      .get(`${API_BASE}/ProductReview/${id}`)
      .then((res) => setReviews(res.data))
      .catch(() => setReviews([])); // Nếu NotFound thì để rỗng
  }, [id]);

  if (!product) return <div className="loading">Đang tải sản phẩm...</div>;

  // === HANDLE POST REVIEW ===
  const handleSubmitReview = async () => {
    const token = localStorage.getItem("token");
    if (!token) {
      alert("Vui lòng đăng nhập để gửi đánh giá!");
      return;
    }

    if (!newReview.rating || !newReview.content.trim()) {
      alert("Vui lòng nhập đầy đủ thông tin và chọn số sao!");
      return;
    }

    const payload = {
      productId: parseInt(id),
      rating: newReview.rating,
      reviewContent: newReview.content,
      isVerifiedPurchase: true,
    };
      // 👉 Thêm dòng này
  console.log("=== DEBUG POST Review ===");
  console.log("Token:", token);
  console.log("Payload:", payload);

    try {
      setLoading(true);
      await axios.post(`${API_BASE}/ProductReview`, payload, {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      // Sau khi gửi xong → refresh danh sách review
  // ✅ Sau khi gửi xong → refresh danh sách review (có token)
  const res = await axios.get(`${API_BASE}/ProductReview/${id}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  setReviews(res.data);

      // Reset form
      setNewReview({ name: "", rating: 0, content: "" });
      alert("Đánh giá của bạn đã được gửi!");
    } catch (err) {
      console.error(err);
      alert("Gửi đánh giá thất bại!");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="detail-wrapper">
      <div className="detail-container">
        {/* =========== ẢNH =========== */}
        <div className="detail-left">
          <img src={selectedImage} alt={product.title} className="main-image" />
          <div className="thumbnail-row">
            {product.imageUrls?.map((img, i) => (
              <img
                key={i}
                src={img}
                alt={`thumb-${i}`}
                className={`thumb ${selectedImage === img ? "active" : ""}`}
                onClick={() => setSelectedImage(img)}
              />
            ))}
          </div>
        </div>

        {/* =========== THÔNG TIN =========== */}
        <div className="detail-right">
          <span className="category">{product.categoryName}</span>
          <h2>{product.title}</h2>
          <p className="seller">
            👤 Người bán: <b>{product.sellerName}</b>
          </p>

          <div className="price-box">
            <h4>Giá bán</h4>
            <div className="price">{product.price.toLocaleString()} ₫</div>
          </div>

          <p>
            <b>Tình trạng:</b> {product.condition}
          </p>
          <p>
            <b>Địa điểm:</b> {product.locations}
          </p>

          <div className="button-row">
            <button className="buy-btn">🛒 Mua ngay</button>
            <button className="contact-btn">💬 Liên hệ người bán</button>
          </div>
        </div>
      </div>

      {/* =========== THÔNG SỐ =========== */}
      <div className="spec-section">
        <h3>Thông số kỹ thuật</h3>
        <table className="spec-table">
          <tbody>
            {product.descriptions
              ?.split("\\n")
              .filter((line) => line.trim() !== "")
              .map((line, i) => {
                const parts = line.split(":");
                return (
                  <tr key={i}>
                    <td>{parts[0]?.trim()}</td>
                    <td>{parts.slice(1).join(":").trim()}</td>
                  </tr>
                );
              })}
          </tbody>
        </table>
      </div>

      {/* =========== REVIEW =========== */}
      <div className="review-section">
        <h3>Đánh giá sản phẩm</h3>

        <div className="review-form">
          <h4>Viết đánh giá của bạn</h4>
          <input
            type="text"
            placeholder="Tên của bạn"
            value={newReview.name}
            onChange={(e) => setNewReview({ ...newReview, name: e.target.value })}
          />

          <div className="rating-input">
            {[1, 2, 3, 4, 5].map((star) => (
              <span
                key={star}
                style={{
                  fontSize: "22px",
                  color: newReview.rating >= star ? "#ffb300" : "#ccc",
                  cursor: "pointer",
                }}
                onClick={() => setNewReview({ ...newReview, rating: star })}
              >
                ★
              </span>
            ))}
          </div>

          <textarea
            placeholder="Chia sẻ trải nghiệm của bạn về sản phẩm..."
            value={newReview.content}
            onChange={(e) => setNewReview({ ...newReview, content: e.target.value })}
          ></textarea>

          <button className="submit-btn" onClick={handleSubmitReview} disabled={loading}>
            {loading ? "Đang gửi..." : "Gửi đánh giá"}
          </button>
        </div>

        <h4>Tất cả đánh giá</h4>
        {reviews.length === 0 ? (
          <p>Chưa có đánh giá nào cho sản phẩm này.</p>
        ) : (
          reviews.map((r) => (
            <div className="review-card" key={r.id}>
              <div className="review-avatar">
                {r.userName ? r.userName.charAt(0) : "U"}
              </div>
              <div className="review-content">
                <div className="review-header">
                  <b>{r.userName || "Người dùng"}</b>
                  <span className="review-date">
                    {new Date(r.createdAt).toLocaleDateString("vi-VN")}
                  </span>
                </div>
                <div className="review-stars">
                  {"★".repeat(r.rating)}{"☆".repeat(5 - r.rating)}
                </div>
                <p>{r.reviewContent}</p>
              </div>
            </div>
          ))
        )}
      </div>

      <div className="page-bottom-space"></div>
    </div>
  );
}
