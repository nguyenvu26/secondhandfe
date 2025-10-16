import React, { useState } from "react";
import "../component/Login.css";
import logo from "../assets/Recloop.jpg";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext"; // ✅

function Login() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const { login } = useAuth(); // ✅
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const res = await fetch("https://api.recloopmart.com/api/Auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await res.json();

      if (res.ok) {
        login(data); // ✅ Cập nhật Context và localStorage
        window.dispatchEvent(new Event("userChanged")); // 👈 báo Navbar update liền

        alert(`✅ Xin chào ${data.user.fullName}`);
        navigate("/");
      } else {
        alert(`❌ ${data.message || "Đăng nhập thất bại"}`);
      }
    } catch (err) {
      alert("⚠️ Không thể kết nối đến máy chủ!");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-container">
        <div className="login-logo">
          <img src={logo} alt="Recloop Mart" />
          <h2>Recloop Mart</h2>
        </div>
        <h3 className="login-title">Đăng nhập tài khoản</h3>
        <form onSubmit={handleSubmit}>
          <input
            type="email"
            name="email"
            placeholder="Email"
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
          <input
            type="password"
            name="password"
            placeholder="Mật khẩu"
            onChange={(e) => setForm({ ...form, password: e.target.value })}
          />
          <button type="submit" className="login-btn" disabled={loading}>
            {loading ? "Đang đăng nhập..." : "Đăng nhập"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default Login;
