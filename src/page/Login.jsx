import React, { useState } from "react";
import "../component/Login.css";
import logo from "../assets/Recloop.jpg";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { FaEnvelope, FaLock, FaSignInAlt, FaUserPlus } from "react-icons/fa";

function Login() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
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
        login(data);
        window.dispatchEvent(new Event("userChanged"));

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
        {/* Logo Section */}
        <div className="login-logo">
          <img src={logo} alt="Recloop Mart" />
          <h2>Recloop Mart</h2>
        </div>

        {/* Title Section */}
        <div className="login-header">
          <h3 className="login-title">Chào Mừng Trở Lại!</h3>
          <p className="login-subtitle">
            Đăng nhập để tiếp tục sử dụng tài khoản
          </p>
        </div>

        {/* Form Section */}
        <form onSubmit={handleSubmit} className="login-form">
          <div className="form-section">
            <h4 className="section-title">
              <FaSignInAlt className="section-icon" />
              Thông Tin Đăng Nhập
            </h4>

            <div className="input-group">
              <FaEnvelope className="input-icon" />
              <input
                type="email"
                name="email"
                placeholder="Địa chỉ email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                required
              />
            </div>

            <div className="input-group">
              <FaLock className="input-icon" />
              <input
                type="password"
                name="password"
                placeholder="Mật khẩu"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                required
              />
            </div>
          </div>

          <button type="submit" className="login-btn" disabled={loading}>
            {loading ? (
              <>
                <span className="spinner"></span>
                Đang đăng nhập...
              </>
            ) : (
              <>
                <FaSignInAlt />
                Đăng Nhập
              </>
            )}
          </button>
        </form>

        {/* Footer Section */}
        <div className="login-footer">
          <p>
            Chưa có tài khoản?{" "}
            <a href="/Register" className="signup-link">
              <FaUserPlus /> Đăng ký ngay
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Login;
