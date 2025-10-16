import React, { useEffect, useState } from "react";
import HeroSection from "../component/HeroSection";
import CategoryFilter from "../component/CategoryFilter";
import ProductCard from "../component/ProductCard";
import AI from "../component/AI";
import { Pagination } from "react-bootstrap";



function Home() {
  const [allProducts, setAllProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  // 🔹 Fetch dữ liệu sản phẩm
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await fetch("https://api.recloopmart.com/api/Product");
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
    setCurrentPage(1); // Reset về trang 1 khi đổi category
  }, [selectedCategory, allProducts]);

  return (
    <>
      <HeroSection />

      <div className="container mt-n5 position-relative" style={{ zIndex: 2 }}>
        <CategoryFilter onSelectCategory={setSelectedCategory} />
      </div>

      <div className="container" style={{ marginTop: '-20px' }}>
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

        {/* Hiển thị số lượng sản phẩm */}
        {!loading && !error && filteredProducts.length > 0 && (
          <p className="text-center text-muted mb-3">
            Hiển thị {Math.min(currentPage * itemsPerPage, filteredProducts.length)} / {filteredProducts.length} sản phẩm
          </p>
        )}

        {!loading && !error && filteredProducts.length > 0 && (
          <>
            <div className="row">
              {filteredProducts
                .slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage)
                .map((item) => (
                  <div key={item.id} className="col-sm-6 col-md-4 col-lg-3 mb-4">
                    <ProductCard product={item} />
                  </div>
                ))}
            </div>

            {/* Phân trang */}
            {filteredProducts.length > itemsPerPage && (
              <div className="d-flex justify-content-center mt-4">
                <Pagination>
                  <Pagination.First
                    onClick={() => setCurrentPage(1)}
                    disabled={currentPage === 1}
                  />
                  <Pagination.Prev
                    onClick={() => setCurrentPage(currentPage - 1)}
                    disabled={currentPage === 1}
                  />

                  {Array.from(
                    { length: Math.ceil(filteredProducts.length / itemsPerPage) },
                    (_, index) => (
                      <Pagination.Item
                        key={index + 1}
                        active={index + 1 === currentPage}
                        onClick={() => setCurrentPage(index + 1)}
                      >
                        {index + 1}
                      </Pagination.Item>
                    )
                  )}

                  <Pagination.Next
                    onClick={() => setCurrentPage(currentPage + 1)}
                    disabled={currentPage === Math.ceil(filteredProducts.length / itemsPerPage)}
                  />
                  <Pagination.Last
                    onClick={() => setCurrentPage(Math.ceil(filteredProducts.length / itemsPerPage))}
                    disabled={currentPage === Math.ceil(filteredProducts.length / itemsPerPage)}
                  />
                </Pagination>
              </div>
            )}
          </>
        )}
      </div>
      <AI/>
    </>
  );
}

export default Home;
