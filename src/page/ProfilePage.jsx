import React, { useEffect, useState } from "react";
import axios from "axios";
import "./ProfilePage.css";

export default function ProfilePage() {
  const [profile, setProfile] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [formData, setFormData] = useState({});
  const [passwords, setPasswords] = useState({ oldPassword: "", newPassword: "" });
  const API_BASE = "http://103.200.20.149:5000/api";

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) return alert("Vui lòng đăng nhập để xem hồ sơ!");

    axios
      .get(`${API_BASE}/Auth/profile`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((res) => {
        setProfile(res.data);
        setFormData(res.data);
      })
      .catch(() => alert("Lỗi tải hồ sơ."));
  }, []);

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSave = async () => {
    const token = localStorage.getItem("token");
    try {
      await axios.put(`${API_BASE}/Auth/profile`, formData, {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });
      setProfile(formData);
      setIsEditing(false);
      alert("✅ Cập nhật hồ sơ thành công!");
    } catch (err) {
      console.error(err);
      alert("❌ Cập nhật thất bại!");
    }
  };

  const handlePasswordChange = async () => {
    if (!passwords.oldPassword || !passwords.newPassword)
      return alert("Vui lòng nhập đầy đủ thông tin.");

    const token = localStorage.getItem("token");
    try {
      await axios.post(`${API_BASE}/Auth/change-password`, passwords, {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });
      alert("✅ Đổi mật khẩu thành công!");
      setPasswords({ oldPassword: "", newPassword: "" });
      setIsChangingPassword(false);
    } catch (err) {
      console.error(err);
      alert("❌ Mật khẩu cũ không đúng hoặc có lỗi khác!");
    }
  };

  if (!profile) return <div className="loading">Đang tải hồ sơ...</div>;

  return (
    <div className="profile-container">
      <div className="profile-card">
        <div className="avatar-circle">{profile.fullName?.charAt(0).toUpperCase()}</div>

        <h2>{profile.fullName}</h2>
        <p className="email">{profile.email}</p>

        {!isEditing ? (
          <>
            <div className="info-box">
              <p><b>📍 Địa chỉ:</b> {profile.address || "Chưa có"}</p>
              <p><b>🎂 Ngày sinh:</b> {profile.dateOfBirth || "Chưa cập nhật"}</p>
              <p><b>👤 Giới tính:</b> {profile.gender || "Không xác định"}</p>
            </div>

            <button className="edit-btn" onClick={() => setIsEditing(true)}>
              ✏️ Sửa hồ sơ
            </button>
            <button className="change-pass-btn" onClick={() => setIsChangingPassword(true)}>
              🔒 Đổi mật khẩu
            </button>
          </>
        ) : (
          <>
            <div className="edit-form">
              <label>Họ và tên</label>
              <input
                name="fullName"
                value={formData.fullName || ""}
                onChange={handleChange}
              />

              <label>Địa chỉ</label>
              <input
                name="address"
                value={formData.address || ""}
                onChange={handleChange}
              />

              <label>Ngày sinh</label>
              <input
                type="date"
                name="dateOfBirth"
                value={formData.dateOfBirth?.split("T")[0] || ""}
                onChange={handleChange}
              />

              <label>Giới tính</label>
              <select
                name="gender"
                value={formData.gender || ""}
                onChange={handleChange}
              >
                <option value="">-- Chọn --</option>
                <option value="Nam">Nam</option>
                <option value="Nữ">Nữ</option>
                <option value="Khác">Khác</option>
              </select>
            </div>

            <div className="button-group">
              <button className="save-btn" onClick={handleSave}>💾 Lưu</button>
              <button
                className="cancel-btn"
                onClick={() => {
                  setIsEditing(false);
                  setFormData(profile);
                }}
              >
                ❌ Hủy
              </button>
            </div>
          </>
        )}
      </div>

      {/* ==== MODAL ĐỔI MẬT KHẨU ==== */}
      {isChangingPassword && (
        <div className="modal-overlay">
          <div className="modal-box">
            <h3>🔒 Đổi mật khẩu</h3>

            <label>Mật khẩu cũ</label>
            <input
              type="password"
              name="oldPassword"
              value={passwords.oldPassword}
              onChange={(e) =>
                setPasswords({ ...passwords, oldPassword: e.target.value })
              }
            />

            <label>Mật khẩu mới</label>
            <input
              type="password"
              name="newPassword"
              value={passwords.newPassword}
              onChange={(e) =>
                setPasswords({ ...passwords, newPassword: e.target.value })
              }
            />

            <div className="modal-buttons">
              <button className="save-btn" onClick={handlePasswordChange}>
                ✅ Đổi
              </button>
              <button
                className="cancel-btn"
                onClick={() => setIsChangingPassword(false)}
              >
                ❌ Hủy
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
