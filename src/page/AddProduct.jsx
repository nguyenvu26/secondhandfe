import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "../component/AddProduct.css";



function AddProduct() {
  const [form, setForm] = useState({
    title: "",
    descriptions: "",
    price: "",
    condition: "",
    locations: "",
    categoryId: "",
  });

  const [categories, setCategories] = useState([]);
  const [selectedFiles, setSelectedFiles] = useState([]); // file ảnh
  const [previewUrls, setPreviewUrls] = useState([]); // link preview
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  // ✅ Kiểm tra đăng nhập
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      alert("⚠️ Bạn cần đăng nhập trước khi thêm sản phẩm!");
      navigate("/login");
    }
  }, [navigate]);

  // ✅ Lấy danh sách category
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await fetch("http://103.200.20.149:5000/api/Category");
        if (!res.ok) throw new Error("Không thể tải danh mục");
        const data = await res.json();
        setCategories(data);
      } catch (err) {
        console.error(err);
        alert("⚠️ Lỗi tải danh mục sản phẩm!");
      }
    };
    fetchCategories();
  }, []);

  // ✅ Xử lý input thay đổi
  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
  };

  // ✅ Xử lý chọn ảnh (preview)
  const handleFileChange = (e) => {
    const files = Array.from(e.target.files);
    setSelectedFiles(files);

    const previews = files.map((file) => URL.createObjectURL(file));
    setPreviewUrls(previews);
  };

  // ✅ Submit form
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const token = localStorage.getItem("token");
    if (!token) {
      alert("⚠️ Phiên đăng nhập đã hết hạn!");
      navigate("/login");
      return;
    }

    try {
      // 🟢 1. Tạo sản phẩm
      const res = await fetch("http://103.200.20.149:5000/api/Product", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title: form.title,
          descriptions: form.descriptions,
          price: parseFloat(form.price),
          condition: form.condition,
          locations: form.locations,
          categoryId: parseInt(form.categoryId),
        }),
      });

      if (!res.ok) throw new Error("❌ Không thể tạo sản phẩm!");
      const created = await res.json();
      const productId = created.id;

      // 🟢 2. Upload ảnh sau khi tạo sản phẩm
      if (selectedFiles.length > 0) {
        const uploadForm = new FormData();
        selectedFiles.forEach((file) => uploadForm.append("files", file));

        const uploadRes = await fetch(
          `http://103.200.20.149:5000/api/ProductImage/upload-to-cloud/${productId}`,
          {
            method: "POST",
            headers: {
              Authorization: `Bearer ${token}`,
            },
            body: uploadForm,
          }
        );

        if (!uploadRes.ok) {
          const err = await uploadRes.text();
          throw new Error("❌ Upload ảnh thất bại: " + err);
        }
      }

      alert("✅ Thêm sản phẩm và upload ảnh thành công!");
      navigate("/");

    } catch (err) {
      console.error(err);
      alert(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="add-product-page d-flex justify-content-center align-items-center min-vh-100 bg-light">
      <div
        className="add-product-container bg-white shadow p-4 rounded"
        style={{ width: "500px" }}
      >
        <h3 className="text-center mb-4">🛒 Thêm sản phẩm mới</h3>

        <form onSubmit={handleSubmit}>
          <input
            type="text"
            name="title"
            placeholder="Tên sản phẩm"
            className="form-control mb-3"
            value={form.title}
            onChange={handleChange}
            required
          />

          <textarea
            name="descriptions"
            placeholder="Mô tả chi tiết"
            className="form-control mb-3"
            rows="3"
            value={form.descriptions}
            onChange={handleChange}
          ></textarea>

          <input
            type="number"
            name="price"
            placeholder="Giá bán (VND)"
            className="form-control mb-3"
            value={form.price}
            onChange={handleChange}
            required
          />

          <input
            type="text"
            name="condition"
            placeholder="Tình trạng (VD: Mới 90%)"
            className="form-control mb-3"
            value={form.condition}
            onChange={handleChange}
          />

          <input
            type="text"
            name="locations"
            placeholder="Địa điểm (VD: Quy Nhơn)"
            className="form-control mb-3"
            value={form.locations}
            onChange={handleChange}
          />

          {/* Dropdown danh mục */}
          <select
            name="categoryId"
            className="form-control mb-4"
            value={form.categoryId}
            onChange={handleChange}
            required
          >
            <option value="">-- Chọn danh mục sản phẩm --</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>

          {/* Upload ảnh */}
          <div className="mb-3">
            <label className="form-label fw-bold">📷 Chọn ảnh sản phẩm</label>
            <input
              type="file"
              multiple
              accept="image/*"
              className="form-control"
              onChange={handleFileChange}
            />

            {/* Preview ảnh */}
            {previewUrls.length > 0 && (
              <div className="d-flex flex-wrap mt-3">
                {previewUrls.map((url, i) => (
                  <img
                    key={i}
                    src={url}
                    alt="preview"
                    className="me-2 mb-2"
                    style={{
                      width: 90,
                      height: 90,
                      objectFit: "cover",
                      borderRadius: 6,
                      border: "1px solid #ccc",
                    }}
                  />
                ))}
              </div>
            )}
          </div>

          <button
            type="submit"
            className="btn btn-primary w-100"
            disabled={loading}
          >
            {loading ? "Đang xử lý..." : "Thêm sản phẩm"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default AddProduct;
