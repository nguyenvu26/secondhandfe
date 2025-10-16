import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./Navbar.css";
import avatarDefault from "../assets/avatar.jpg";
import logo from "../assets/Recloop.jpg"; // ✅ ảnh bạn upload (đặt vào /assets)

function Navbar() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  // ✅ Hàm load user từ localStorage
  const loadUser = () => {
    const storedUser = localStorage.getItem("user");
    setUser(storedUser ? JSON.parse(storedUser) : null);
  };

  // ✅ Khi component mount → load user & lắng nghe sự kiện userChanged
  useEffect(() => {
    loadUser();

    // lắng nghe khi login/logout thay đổi user
    window.addEventListener("userChanged", loadUser);

    // cleanup
    return () => window.removeEventListener("userChanged", loadUser);
  }, []);

  // ✅ Khi click Logout
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
    window.dispatchEvent(new Event("userChanged")); // 🔥 báo lại navbar update
    navigate("/login");
  };

  return (
    <nav className="navbar navbar-expand-lg bg-dark navbar-dark px-4 py-3 shadow">
      {/* Logo */}
      <Link className="navbar-brand d-flex align-items-center" to="/">
        <img src={logo} alt="Recloop Mart" className="navbar-logo" />
        <strong>Recloop Mart</strong>
      </Link>

      {/* Menu chính */}
      <ul className="navbar-nav ms-auto align-items-center">
        <li className="nav-item mx-2">
          <Link className="nav-link" to="/">
            Trang chủ
          </Link>
        </li>

        <li className="nav-item dropdown service-dropdown mx-2">
          <button
            className="nav-link dropdown-toggle"
            data-bs-toggle="dropdown"
            style={{
              background: "none",
              border: "none",
              cursor: "pointer",
              padding: "0.5rem 1rem",
            }}
          >
            Dịch vụ
          </button>
          <ul className="dropdown-menu custom-dropdown shadow-lg">
            <li>
              <Link className="dropdown-item" to="/add-product">
                🛒 Đăng bán sản phẩm
              </Link>
            </li>

            <li>
              <Link className="dropdown-item" to="/your-products">
                📦 Sản phẩm của bạn
              </Link>
            </li>
            <li>
              <Link className="dropdown-item" to="/profile">
                ⚙️ Quản lý tài khoản
              </Link>
            </li>
          </ul>
        </li>

        <li className="nav-item mx-2">
          <Link className="nav-link" to="/about">
            Về Chúng Tôi
          </Link>
        </li>
      </ul>

      {/* ✅ Nếu chưa đăng nhập */}
      {!user ? (
        <div className="d-flex ms-3">
          <Link to="/login" className="btn btn-outline-light me-2">
            Đăng Nhập
          </Link>
          <Link to="/register" className="btn btn-warning">
            Đăng Ký
          </Link>
        </div>
      ) : (
        /* ✅ Nếu đã đăng nhập */
        <div className="avatar-container ms-3 position-relative">
          <img
            src={user.avatarUrl || avatarDefault}
            alt="avatar"
            className="avatar-img"
            onClick={() => setDropdownOpen(!dropdownOpen)}
          />
          {dropdownOpen && (
            <div className="avatar-dropdown shadow">
              <p className="avatar-name">👋 {user.fullName || "Người dùng"}</p>
              <button
                className="dropdown-item"
                onClick={() => navigate("/profile")}
              >
                ✏️ Sửa hồ sơ
              </button>
              <button
                className="dropdown-item"
                onClick={() => navigate("/wallet")}
              >
                💰 Ví Recloop
              </button>
              <button
                className="dropdown-item"
                onClick={() => navigate("/messenger")}
              >
                💬Tin nhắn
              </button>
              <button
                className="dropdown-item text-danger"
                onClick={handleLogout}
              >
                🚪 Đăng xuất
              </button>
            </div>
          )}
        </div>
      )}
    </nav>
  );
}

export default Navbar;
