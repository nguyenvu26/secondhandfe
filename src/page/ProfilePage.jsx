import React, { useEffect, useState } from "react";
import axios from "axios";
import "./ProfilePage.css";

export default function ProfilePage() {
  const [profile, setProfile] = useState(null);
  const [formData, setFormData] = useState({});
  const [isEditing, setIsEditing] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [passwords, setPasswords] = useState({ oldPassword: "", newPassword: "" });
  const [avatarPreview, setAvatarPreview] = useState("");
  const [uploading, setUploading] = useState(false);

  const API_BASE = "https://api.recloopmart.com/api";
  const token = localStorage.getItem("token");

  // 🧱 Load profile
  useEffect(() => {
    if (!token) return alert("Vui lòng đăng nhập để xem hồ sơ!");
    axios
      .get(`${API_BASE}/Auth/profile`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((res) => {
        setProfile(res.data);
        setFormData(res.data);
        setAvatarPreview(res.data.avatarUrl);
      })
      .catch(() => alert("❌ Lỗi tải hồ sơ."));
  }, [token]);

  // 🧱 Update form
  const handleChange = (e) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  // 🧱 Save profile
  const handleSave = async () => {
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

  // 🧱 Upload Avatar (chỉ thay avatar ở trang profile)
  const handleAvatarUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const formDataFile = new FormData();
    formDataFile.append("file", file);

    setUploading(true);
    try {
      const res = await axios.post(`${API_BASE}/ProductImage/upload-avatar`, formDataFile, {
        headers: {
          "Content-Type": "multipart/form-data",
          Authorization: `Bearer ${token}`,
        },
      });

      const newAvatar = res.data.avatarUrl;
      setAvatarPreview(newAvatar);
      setProfile({ ...profile, avatarUrl: newAvatar });
      alert("✅ Upload avatar thành công!");
    } catch (error) {
      console.error(error);
      alert("❌ Lỗi khi upload avatar!");
    } finally {
      setUploading(false);
    }
  };

  // 🧱 Change password
  const handlePasswordChange = async () => {
    if (!passwords.oldPassword || !passwords.newPassword)
      return alert("Vui lòng nhập đầy đủ thông tin.");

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
        {/* === Avatar === */}
        <div className="avatar-wrapper">
          <label htmlFor="avatar-upload" className="avatar-label">
            <img
              src={avatarPreview || "https://via.placeholder.com/120"}
              alt="Avatar"
              className="profile-avatar"
            />
            <div className="avatar-overlay">🖋</div>
          </label>
          <input
            type="file"
            id="avatar-upload"
            accept="image/*"
            onChange={handleAvatarUpload}
            disabled={uploading}
            hidden
          />
        </div>

        <h2>{profile.fullName}</h2>
        <p className="email">{profile.email}</p>

        {!isEditing ? (
          <>
            <div className="info-box">
              <p><b>📞 Số điện thoại:</b> {profile.phoneNumber || "Chưa có"}</p>
              <p><b>📍 Địa chỉ:</b> {profile.address || "Chưa có"}</p>
              <p><b>🎂 Ngày sinh:</b> {profile.dateOfBirth || "Chưa cập nhật"}</p>
              <p><b>👤 Giới tính:</b> {profile.gender || "Không xác định"}</p>
            </div>

            <button className="edit-btn" onClick={() => setIsEditing(true)}>
              ✏️ Sửa hồ sơ
            </button>
            <button
              className="change-pass-btn"
              onClick={() => setIsChangingPassword(true)}
            >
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

              <label>Số điện thoại</label>
              <input
                name="phoneNumber"
                value={formData.phoneNumber || ""}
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
