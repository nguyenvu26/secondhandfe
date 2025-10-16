import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../component/Register.css";
import logo from "../assets/Recloop.jpg";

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
        alert("✅ " + text + "\nHệ thống sẽ chuyển bạn đến trang xác thực OTP.");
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
        <div className="register-logo">
          <img src={logo} alt="Recloop Mart" />
          <h2>Recloop Mart</h2>
        </div>

        <h3 className="register-title">Create your account</h3>
        <p className="register-subtitle">Join our trusted tech marketplace</p>

        <form onSubmit={handleSubmit}>
          {/* Họ tên */}
          <div className="name-row">
            <input
              type="text"
              name="firstName"
              placeholder="First name"
              value={form.firstName}
              onChange={handleChange}
              required
            />
            <input
              type="text"
              name="lastName"
              placeholder="Last name"
              value={form.lastName}
              onChange={handleChange}
              required
            />
          </div>

          {/* Email */}
          <input
            type="email"
            name="email"
            placeholder="Email address"
            value={form.email}
            onChange={handleChange}
            required
          />

          {/* Số điện thoại */}
          <input
            type="tel"
            name="phoneNumber"
            placeholder="Phone number"
            pattern="[0-9]{10,11}"
            title="Vui lòng nhập số điện thoại hợp lệ (10-11 số)"
            value={form.phoneNumber}
            onChange={handleChange}
            required
          />

          {/* Giới tính */}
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

          {/* Ngày sinh */}
          <input
            type="date"
            name="dateOfBirth"
            value={form.dateOfBirth}
            onChange={handleChange}
            required
          />

          {/* Địa chỉ */}
          <input
            type="text"
            name="address"
            placeholder="Address"
            value={form.address}
            onChange={handleChange}
            required
          />

          {/* Mật khẩu */}
          <input
            type="password"
            name="password"
            placeholder="Password"
            value={form.password}
            onChange={handleChange}
            required
          />

          <input
            type="password"
            name="confirmPassword"
            placeholder="Confirm password"
            value={form.confirmPassword}
            onChange={handleChange}
            required
          />

          {/* Đồng ý điều khoản */}
          <div className="checkbox-row">
            <input
              type="checkbox"
              name="agree"
              checked={form.agree}
              onChange={handleChange}
              required
            />
            <label>
              I agree to the <a href="#">Terms of Service</a> and{" "}
              <a href="#">Privacy Policy</a>
            </label>
          </div>

          {/* Nút submit */}
          <button
            type="submit"
            className="register-btn"
            disabled={loading}
            style={{
              opacity: loading ? 0.7 : 1,
              cursor: loading ? "wait" : "pointer",
            }}
          >
            {loading ? (
              <span>
                <div className="spinner"></div> Đang xử lý...
              </span>
            ) : (
              "Create Account"
            )}
          </button>

          <p className="register-footer">
            Already have an account? <a href="#">Log in</a>
          </p>
        </form>
      </div>
    </div>
  );
}

export default Register;
