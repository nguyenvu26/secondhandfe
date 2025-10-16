import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import ProductCard from "../component/ProductCard";
import "../component/YourProducts.css";

function YourProducts() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [approved, setApproved] = useState([]);
  const [pending, setPending] = useState([]);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      navigate("/login");
      return;
    }

    const fetchAll = async () => {
      try {
        const token = localStorage.getItem("token");

        const [approvedRes, pendingRes] = await Promise.all([
          fetch("https://api.recloopmart.com/api/Post/approved", {
            headers: { Authorization: `Bearer ${token}` },
          }),
          fetch("https://api.recloopmart.com/api/Post/pending", {
            headers: { Authorization: `Bearer ${token}` },
          }),
        ]);

        const approvedData = await approvedRes.json();
        const pendingData = await pendingRes.json();

        console.log("✅ Approved raw:", approvedData);
        console.log("✅ Pending raw:", pendingData);
        console.log("👤 Current user:", user);

        // ❌ Bỏ filter đi
        setApproved(approvedData);
        setPending(pendingData);

        console.log("📦 Approved (no filter):", approvedData);
        console.log("📦 Pending (no filter):", pendingData);
      } catch (err) {
        console.error("Fetch error:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchAll();
  }, [user, navigate]);

  const allProducts = [...approved, ...pending];

  let displayed = [];
  if (filter === "approved") displayed = approved;
  else if (filter === "pending") displayed = pending;
  else displayed = allProducts;

  return (
    <div className="your-products-page container py-4">
      <h2 className="fw-bold mb-4">📦 Sản phẩm của bạn</h2>

      {/* Tabs */}
      <div className="filter-tabs mb-4">
        <button
          className={`tab-btn ${filter === "all" ? "active" : ""}`}
          onClick={() => setFilter("all")}
        >
          Tất cả
        </button>
        <button
          className={`tab-btn ${filter === "pending" ? "active" : ""}`}
          onClick={() => setFilter("pending")}
        >
          ⏳ Chờ duyệt
        </button>
        <button
          className={`tab-btn ${filter === "approved" ? "active" : ""}`}
          onClick={() => setFilter("approved")}
        >
          ✅ Đã duyệt
        </button>
      </div>

      {loading ? (
        <p>Đang tải dữ liệu...</p>
      ) : displayed.length === 0 ? (
        <p>Không có sản phẩm nào.</p>
      ) : (
        <div className="product-list">
          {displayed.map((item) => (
            <ProductCard key={item.id} product={item} />
          ))}
        </div>
      )}
    </div>
  );
}

export default YourProducts;
