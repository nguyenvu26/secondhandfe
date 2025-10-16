import React from "react";
import "./HeroSection.css";

function HeroSection() {
  return (
    <section className="hero">
      <div className="hero-content">
        <h2>Mua và bán một cách tự tin</h2>
        <p>
          Khám phá những món hời tuyệt vời trên hàng ngàn sản phẩm từ những người
          bán hàng đáng tin cậy trong cộng đồng của bạn
        </p>

        <div className="search-bar">
          <input type="text" placeholder="Tìm kiếm sản phẩm..." />
          <button>Tìm kiếm</button>
        </div>
      </div>
    </section>
  );
}

export default HeroSection;
