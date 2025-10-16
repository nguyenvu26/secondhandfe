import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../component/Register.css";
import logo from "../assets/Recloop.jpg";
import {
  FaUser,
  FaEnvelope,
  FaLock,
  FaPhone,
  FaMapMarkerAlt,
  FaCalendarAlt,
  FaUserPlus,
  FaSignInAlt,
  FaVenusMars,
  FaShieldAlt,
} from "react-icons/fa";

function Register() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    confirmPassword: "",
    phoneNumber: "",
    gender: "",
    dateOfBirth: "",
    address: "",
    agree: false,
  });

  // ✅ Cập nhật input
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm({
      ...form,
      [name]: type === "checkbox" ? checked : value,
    });
  };

  // ✅ Gửi form
  const handleSubmit = async (e) => {
    e.preventDefault();

    // Kiểm tra dữ liệu
    if (
      !form.firstName ||
      !form.lastName ||
      !form.email ||
      !form.password ||
      !form.phoneNumber ||
      !form.gender ||
      !form.dateOfBirth ||
      !form.address
    ) {
      alert("⚠️ Vui lòng nhập đầy đủ thông tin!");
      return;
    }

    if (form.password !== form.confirmPassword) {
      alert("⚠️ Mật khẩu xác nhận không trùng khớp!");
      return;
    }

    const payload = {
      email: form.email,
      password: form.password,
      fullName: `${form.firstName} ${form.lastName}`,
      phoneNumber: form.phoneNumber,
      gender: form.gender,
      dateOfBirth: form.dateOfBirth,
      address: form.address,
    };

    setLoading(true);

    try {
      const res = await fetch("https://api.recloopmart.com/api/Auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const text = await res.text();

      if (res.ok) {
        alert(
          "✅ " + text + "\nHệ thống sẽ chuyển bạn đến trang xác thực OTP."
        );
        localStorage.setItem("userEmail", form.email);
        navigate("/otp");
      } else {
        alert("❌ Lỗi đăng ký: " + text);
      }
    } catch (error) {
      console.error("❌ Fetch error:", error);
      alert("⚠️ Không thể kết nối đến máy chủ!");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="register-page">
      <div className="register-container">
        {/* Logo Section */}
        <div className="register-logo">
          <img src={logo} alt="Recloop Mart" />
          <h2>Recloop Mart</h2>
        </div>

        {/* Header Section */}
        <div className="register-header">
          <h3 className="register-title">Tạo Tài Khoản Mới</h3>
          <p className="register-subtitle">
            Tham gia thị trường công nghệ uy tín của chúng tôi
          </p>
        </div>

        <form onSubmit={handleSubmit} className="register-form">
          {/* Personal Information Section */}
          <div className="form-section">
            <h4 className="section-title">
              <FaUser className="section-icon" />
              Thông Tin Cá Nhân
            </h4>

            <div className="name-row">
              <div className="input-group">
                <FaUser className="input-icon" />
                <input
                  type="text"
                  name="firstName"
                  placeholder="Họ"
                  value={form.firstName}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="input-group">
                <FaUser className="input-icon" />
                <input
                  type="text"
                  name="lastName"
                  placeholder="Tên"
                  value={form.lastName}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>
          </div>

          {/* Contact Information Section */}
          <div className="form-section">
            <h4 className="section-title">
              <FaEnvelope className="section-icon" />
              Thông Tin Liên Hệ
            </h4>

            <div className="input-group">
              <FaEnvelope className="input-icon" />
              <input
                type="email"
                name="email"
                placeholder="Địa chỉ email"
                value={form.email}
                onChange={handleChange}
                required
              />
            </div>

            <div className="input-group">
              <FaPhone className="input-icon" />
              <input
                type="tel"
                name="phoneNumber"
                placeholder="Số điện thoại"
                pattern="[0-9]{10,11}"
                title="Vui lòng nhập số điện thoại hợp lệ (10-11 số)"
                value={form.phoneNumber}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          {/* Gender Section */}
          <div className="form-section">
            <h4 className="section-title">
              <FaVenusMars className="section-icon" />
              Giới Tính
            </h4>

            <div className="gender-row">
              <label>
                <input
                  type="radio"
                  name="gender"
                  value="Nam"
                  checked={form.gender === "Nam"}
                  onChange={handleChange}
                  required
                />{" "}
                Nam
              </label>
              <label>
                <input
                  type="radio"
                  name="gender"
                  value="Nữ"
                  checked={form.gender === "Nữ"}
                  onChange={handleChange}
                  required
                />{" "}
                Nữ
              </label>
              <label>
                <input
                  type="radio"
                  name="gender"
                  value="Khác"
                  checked={form.gender === "Khác"}
                  onChange={handleChange}
                  required
                />{" "}
                Khác
              </label>
            </div>
          </div>

          {/* Date of Birth Section */}
          <div className="form-section">
            <h4 className="section-title">
              <FaCalendarAlt className="section-icon" />
              Ngày Tháng Năm Sinh
            </h4>

            <div className="input-group">
              <FaCalendarAlt className="input-icon" />
              <input
                type="date"
                name="dateOfBirth"
                value={form.dateOfBirth}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          {/* Address Section */}
          <div className="form-section">
            <h4 className="section-title">
              <FaMapMarkerAlt className="section-icon" />
              Địa Chỉ
            </h4>

            <div className="input-group">
              <FaMapMarkerAlt className="input-icon" />
              <input
                type="text"
                name="address"
                placeholder="Địa chỉ của bạn"
                value={form.address}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          {/* Security Section */}
          <div className="form-section">
            <h4 className="section-title">
              <FaShieldAlt className="section-icon" />
              Bảo Mật
            </h4>

            <div className="input-group">
              <FaLock className="input-icon" />
              <input
                type="password"
                name="password"
                placeholder="Mật khẩu"
                value={form.password}
                onChange={handleChange}
                required
              />
            </div>

            <div className="input-group">
              <FaLock className="input-icon" />
              <input
                type="password"
                name="confirmPassword"
                placeholder="Xác nhận mật khẩu"
                value={form.confirmPassword}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          {/* Terms Agreement */}
          <div className="checkbox-section">
            <label className="checkbox-label">
              <input
                type="checkbox"
                name="agree"
                checked={form.agree}
                onChange={handleChange}
                required
              />
              <span>
                Tôi đồng ý với{" "}
                <a href="/terms" onClick={(e) => e.preventDefault()}>
                  Điều khoản dịch vụ
                </a>{" "}
                và{" "}
                <a href="/privacy" onClick={(e) => e.preventDefault()}>
                  Chính sách bảo mật
                </a>
              </span>
            </label>
          </div>

          {/* Submit Button */}
          <button type="submit" className="register-btn" disabled={loading}>
            {loading ? (
              <>
                <span className="spinner"></span>
                Đang xử lý...
              </>
            ) : (
              <>
                <FaUserPlus />
                Tạo Tài Khoản
              </>
            )}
          </button>

          {/* Footer */}
          <div className="register-footer">
            <p>
              Đã có tài khoản?{" "}
              <a href="/Login" className="login-link">
                <FaSignInAlt /> Đăng nhập ngay
              </a>
            </p>
          </div>
        </form>
      </div>
    </div>
  );
}

export default Register;
