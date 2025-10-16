import React, { useState } from "react";
import axios from "axios";
import "./AddWallet.css";

export default function AddWallet() {
  const [amount, setAmount] = useState("");
  const [loading, setLoading] = useState(false);
  const API_BASE = "https://api.recloopmart.com/api";

  const handleDeposit = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem("token");

    if (!token) {
      alert("Vui lòng đăng nhập trước khi nạp tiền!");
      return;
    }

    if (!amount || amount <= 0) {
      alert("Vui lòng nhập số tiền hợp lệ!");
      return;
    }

    setLoading(true);
    try {
      const res = await axios.post(
        `${API_BASE}/Wallet/deposits`,
        { amount: Number(amount) },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      const { checkoutUrl } = res.data;
      if (checkoutUrl) {
        // ✅ Redirect tới trang thanh toán của PayOS
        window.location.href = checkoutUrl;
      } else {
        alert("Không nhận được liên kết thanh toán!");
      }
    } catch (err) {
      console.error("Lỗi khi tạo giao dịch nạp:", err);
      alert("Có lỗi xảy ra khi tạo giao dịch nạp tiền!");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="addwallet-wrapper">
      <div className="addwallet-card">
        <h2>💰 Nạp tiền vào ví</h2>
        <p>Nhập số tiền bạn muốn nạp (VNĐ):</p>

        <form onSubmit={handleDeposit}>
          <input
            type="number"
            placeholder="Ví dụ: 50000"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />
          <button type="submit" disabled={loading}>
            {loading ? "Đang xử lý..." : "Nạp tiền ngay"}
          </button>
        </form>
      </div>
    </div>
  );
}
