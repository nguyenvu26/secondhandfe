import React, { useEffect, useState } from "react";
import axios from "axios";
import "./WalletPage.css";

export default function WalletPage() {
  const API_BASE = "https://api.recloopmart.com/api";
  const [balance, setBalance] = useState(0);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      alert("Vui lòng đăng nhập để xem ví của bạn!");
      return;
    }

    const headers = { Authorization: `Bearer ${token}` };

    Promise.all([
      axios.get(`${API_BASE}/Wallet/balance`, { headers }),
      axios.get(`${API_BASE}/Wallet/transactions`, { headers }),
    ])
      .then(([balRes, txRes]) => {
        setBalance(balRes.data.balance || 0);
        setTransactions(txRes.data.data || []);
      })
      .catch((err) => console.error("Lỗi tải dữ liệu ví:", err))
      .finally(() => setLoading(false));
  }, []);

  const formatDate = (date) =>
    date ? new Date(date).toLocaleString("vi-VN") : "-";

  const formatCurrency = (num) =>
    num.toLocaleString("vi-VN", { style: "currency", currency: "VND" });

  if (loading) return <div className="loading">Đang tải ví của bạn...</div>;

  return (
    <div className="wallet-wrapper">
      {/* ==== BALANCE CARD ==== */}
      <div className="wallet-balance-card">
        <div className="wallet-icon">💳</div>
        <div className="wallet-balance-info">
          <h3>Wallet Balance</h3>
          <p className="wallet-amount">{formatCurrency(balance)}</p>
          <span className="wallet-label">Số Dư Của Bạn</span>
        </div>
  <button
  className="add-wallet-btn"
  onClick={() => (window.location.href = "/add-wallet")}
>
  Nạp Tiền
</button>

      </div>

      {/* ==== TRANSACTION TABLE ==== */}
      <div className="wallet-table">
        <h3>Lịch sử giao dịch</h3>
        {transactions.length === 0 ? (
          <p className="no-tx">Chưa có giao dịch nào.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Mã</th>
                <th>Loại</th>
                <th>Số tiền</th>
                <th>Đơn vị</th>
                <th>Trạng thái</th>
                <th>Nhà cung cấp</th>
                <th>Thông tin chuyển khoản</th>
                <th>Thời gian khởi tạo</th>
                <th>Thời gian hoàn thành</th>
              </tr>
            </thead>
            <tbody>
              {transactions.map((tx, i) => (
                <tr key={tx.id || i}>
                  <td>{`TXN-${String(tx.id).padStart(3, "0")}`}</td>
                  <td>
                    <span
                      className={`type-badge ${
                        tx.type === "Deposit"
                          ? "deposit"
                          : tx.type === "Withdraw"
                          ? "withdraw"
                          : "payment"
                      }`}
                    >
                      {tx.type}
                    </span>
                  </td>
                  <td
                    className={`amount ${
                      tx.type === "Deposit"
                        ? "positive"
                        : tx.type === "Withdraw"
                        ? "negative"
                        : ""
                    }`}
                  >
                    {tx.type === "Deposit" ? "+" : "-"}
                    {formatCurrency(tx.amount)}
                  </td>
                  <td>{tx.currency}</td>
                  <td>
                    <span
                      className={`status-badge ${
                        tx.status.toLowerCase() === "completed"
                          ? "completed"
                          : tx.status.toLowerCase() === "pending"
                          ? "pending"
                          : "failed"
                      }`}
                    >
                      {tx.status}
                    </span>
                  </td>
                  <td>
                    <span className="provider">{tx.provider}</span>
                  </td>
                  <td className="desc">{tx.description}</td>
                  <td>{formatDate(tx.createdAt)}</td>
                  <td>{formatDate(tx.completedAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
