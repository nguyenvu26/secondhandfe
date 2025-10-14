import React, { useState } from "react";
import { FaHeart, FaEye, FaShoppingCart } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import "./ProductCard.css";

function ProductCard({ product }) {
  const [hovered, setHovered] = useState(false);
  const navigate = useNavigate();

  const imageUrl =
    product.imageUrls && product.imageUrls.length > 0
      ? product.imageUrls[0]
      : "https://via.placeholder.com/400x300?text=No+Image";

  return (
    <div
      className="product-card-animated"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div className="image-wrapper">
        <img src={imageUrl} alt={product.title} className="product-img" />

        {/* Overlay khi hover */}
        <div className={`overlay ${hovered ? "show" : ""}`}>
          <div className="icon-group">
            <div className="icon-btn"><FaHeart /></div>

            {/* 👁 Ấn để chuyển sang trang chi tiết */}
            <div
              className="icon-btn"
              onClick={() => navigate(`/product/${product.id}`)}
              title="Xem chi tiết"
            >
              <FaEye />
            </div>

            <div className="icon-btn"><FaShoppingCart /></div>
          </div>
        </div>
      </div>

      <div className="product-info">
        <h5 className="product-title">{product.title}</h5>
        <p className="product-location text-muted">{product.locations}</p>
        <p className="product-price">${product.price.toLocaleString()}</p>
      </div>

      {/* Nút xem thông tin */}
      <div
        className={`add-cart-btn ${hovered ? "show" : ""}`}
        onClick={() => navigate(`/product/${product.id}`)}
      >
        <FaShoppingCart className="me-2" /> Thông tin sản phẩm
      </div>
    </div>
  );
}

export default ProductCard;
