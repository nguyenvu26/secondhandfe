import React, { useState, useRef, useEffect } from "react";
import "../component/Otp.css";
import { useNavigate } from "react-router-dom";

function Otp() {
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [timer, setTimer] = useState(30);
  const [loading, setLoading] = useState(false);
  const inputs = useRef([]);
  const navigate = useNavigate();

  // 📦 Lấy email lưu tạm sau khi đăng ký
  const email = localStorage.getItem("userEmail");

  // Countdown resend
  useEffect(() => {
    if (timer > 0) {
      const interval = setInterval(() => setTimer((prev) => prev - 1), 1000);
      return () => clearInterval(interval);
    }
  }, [timer]);

  // Xử lý nhập OTP
  const handleChange = (value, index) => {
    if (/^[0-9]?$/.test(value)) {
      const newOtp = [...otp];
      newOtp[index] = value;
      setOtp(newOtp);
      if (value && index < 5) {
        inputs.current[index + 1].focus();
      }
    }
  };

  // Gửi lại OTP (chưa có endpoint resend nên tạm giả lập)
  const handleResend = () => {
    if (timer === 0) {
      setTimer(30);
      alert("🔁 OTP mới đã được gửi đến email của bạn!");
    }
  };

  // Submit xác nhận OTP
  const handleSubmit = async (e) => {
    e.preventDefault();
    const code = otp.join("");

    if (code.length !== 6) {
      alert("⚠️ Vui lòng nhập đủ 6 chữ số OTP!");
      return;
    }

    if (!email) {
      alert("⚠️ Không tìm thấy email! Vui lòng đăng ký lại.");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("https://api.recloopmart.com/api/Auth/verify-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email,
          otp: code,
        }),
      });

      const text = await res.text();

      if (res.ok) {
        alert("✅ " + text + "\nVui lòng đăng nhập.");
        localStorage.removeItem("userEmail"); // xóa email sau khi xác thực
        navigate("/login");
      } else {
        alert("❌ " + text);
      }
    } catch (error) {
      console.error("❌ Fetch error:", error);
      alert("⚠️ Không thể kết nối đến máy chủ.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="otp-container">
      <div className="otp-box shadow-lg">
        <h3 className="otp-title">Xác nhận Mã OTP</h3>
        <p className="otp-subtitle">
          Vui lòng nhập mã gồm 6 chữ số đã được gửi đến email của bạn.
        </p>

        <form onSubmit={handleSubmit}>
          <div className="otp-inputs">
            {otp.map((digit, index) => (
              <input
                key={index}
                type="text"
                maxLength="1"
                value={digit}
                ref={(el) => (inputs.current[index] = el)}
                onChange={(e) => handleChange(e.target.value, index)}
              />
            ))}
          </div>

          <p
            className="resend-text"
            style={{ color: timer === 0 ? "#007bff" : "#6c757d" }}
            onClick={handleResend}
          >
            {timer > 0 ? `Gửi lại mã OTP (${timer}s)` : "Gửi lại mã OTP"}
          </p>

          <button
            type="submit"
            className="otp-btn"
            disabled={loading}
            style={{
              opacity: loading ? 0.7 : 1,
              cursor: loading ? "wait" : "pointer",
            }}
          >
            {loading ? "Đang xác thực..." : "Xác nhận"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default Otp;
