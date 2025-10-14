import React, { useEffect, useState } from "react";
import HeroSection from "../component/HeroSection";
import CategoryFilter from "../component/CategoryFilter";
import ProductCard from "../component/ProductCard";
import AI from "../component/AI";



function Home() {
  const [allProducts, setAllProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // 🔹 Fetch dữ liệu sản phẩm
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await fetch("http://103.200.20.149:5000/api/Product");
        if (!response.ok) throw new Error("Failed to fetch products");

        const data = await response.json();
        setAllProducts(data);
        setFilteredProducts(data);
        console.log("✅ Loaded products:", data);
      } catch (err) {
        console.error("❌ Fetch error:", err);
        setError("Không thể tải danh sách sản phẩm. Vui lòng thử lại sau.");
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  // 🔹 Khi đổi category → lọc sản phẩm
  useEffect(() => {
    if (selectedCategory === "All") {
      setFilteredProducts(allProducts);
    } else {
      const filtered = allProducts.filter(
        (p) =>
          p.categoryName &&
          p.categoryName.toLowerCase() === selectedCategory.toLowerCase()
      );
      setFilteredProducts(filtered);
    }
  }, [selectedCategory, allProducts]);

  return (
    <>
      <HeroSection />

      <div className="container mt-n5 position-relative" style={{ zIndex: 2 }}>
        <CategoryFilter onSelectCategory={setSelectedCategory} />
      </div>

      <div className="container mt-5">
        <h4 className="text-center fw-bold mb-4 text-dark">
          {selectedCategory === "All"
            ? "Tất cả sản phẩm"
            : `Danh mục: ${selectedCategory}`}
        </h4>

        {loading && (
          <p className="text-center text-muted fs-5">Đang tải sản phẩm...</p>
        )}

        {error && <p className="text-center text-danger fs-6">{error}</p>}

        {!loading && !error && filteredProducts.length === 0 && (
          <p className="text-center text-muted fs-6">
            Không có sản phẩm nào trong danh mục này.
          </p>
        )}

        {!loading && !error && filteredProducts.length > 0 && (
          <div className="row">
            {filteredProducts.map((item) => (
              <div key={item.id} className="col-sm-6 col-md-4 col-lg-3 mb-4">
                <ProductCard product={item} />
              </div>
            ))}
          </div>
        )}
      </div>
      <AI/>
    </>
  );
}

export default Home;
