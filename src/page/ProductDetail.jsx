import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";
import "./ProductDetail.css";

export default function ProductDetail() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [selectedImage, setSelectedImage] = useState("");
  const [reviews, setReviews] = useState([]);
  const [newReview, setNewReview] = useState({ rating: 0, content: "" });
  const [loading, setLoading] = useState(false);
  const [reviewLoading, setReviewLoading] = useState(false);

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
  const fetchReviews = async () => {
    const token = localStorage.getItem("token");
    setReviewLoading(true);
    try {
      const res = await axios.get(`${API_BASE}/ProductReview/${id}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      setReviews(res.data);
    } catch (err) {
      console.error("Lỗi khi tải đánh giá:", err);
      setReviews([]);
    } finally {
      setReviewLoading(false);
    }
  };

  useEffect(() => {
    fetchReviews();
  }, [id]);

  if (!product) return <div className="loading">Đang tải sản phẩm...</div>;

  // === POST REVIEW ===
  const handleSubmitReview = async () => {
    const token = localStorage.getItem("token");
    if (!token) {
      alert("Vui lòng đăng nhập để gửi đánh giá!");
      return;
    }

    if (!newReview.rating || !newReview.content.trim()) {
      alert("Vui lòng nhập nội dung và chọn số sao!");
      return;
    }

    const payload = {
      productId: parseInt(id),
      rating: newReview.rating,
      reviewContent: newReview.content,
      isVerifiedPurchase: true,
    };

    try {
      setLoading(true);
      await axios.post(`${API_BASE}/ProductReview`, payload, {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      await fetchReviews(); // refresh danh sách review

      setNewReview({ rating: 0, content: "" });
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
        {/* ==== ẢNH ==== */}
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

        {/* ==== THÔNG TIN ==== */}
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

      {/* ==== THÔNG SỐ ==== */}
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

      {/* ==== REVIEW ==== */}
      <div className="review-section">
        <h3>Đánh giá sản phẩm</h3>

        <div className="review-form">
          <h4>Viết đánh giá của bạn</h4>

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
            placeholder="Chia sẻ trải nghiệm của bạn..."
            value={newReview.content}
            onChange={(e) =>
              setNewReview({ ...newReview, content: e.target.value })
            }
          ></textarea>

          <button
            className="submit-btn"
            onClick={handleSubmitReview}
            disabled={loading}
          >
            {loading ? "Đang gửi..." : "Gửi đánh giá"}
          </button>
        </div>

        <h4>Tất cả đánh giá</h4>

        {reviewLoading ? (
          <p>⏳ Đang tải đánh giá...</p>
        ) : reviews.length === 0 ? (
          <p>Chưa có đánh giá nào cho sản phẩm này.</p>
        ) : (
          <div className="reviews-list">
            {reviews.map((r) => (
              <div className="review-item" key={r.id}>
                <div className="review-left">
                  <div className="review-avatar-circle">
                    {r.userName ? r.userName.charAt(0).toUpperCase() : "?"}
                  </div>
                </div>

                <div className="review-right">
                  <div className="review-header">
                    <span className="review-name">
                      {r.userName || "Người dùng"}
                    </span>
                    <span className="review-stars">
                      {"★".repeat(r.rating)}{"☆".repeat(5 - r.rating)}
                    </span>
                  </div>
                  <span className="review-date">
                    {new Date(r.createdAt).toLocaleDateString("vi-VN")}
                  </span>

                  <p className="review-content-text">{r.reviewContent}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="page-bottom-space"></div>
    </div>
  );
}
