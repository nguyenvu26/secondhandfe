import React, { useEffect, useState } from "react";

function CategoryFilter({ onSelectCategory }) {
  const [categories, setCategories] = useState(["All"]);
  const [activeCategory, setActiveCategory] = useState("All");

  // 🔹 Fetch category thật từ API
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await fetch("https://api.recloopmart.com/api/Category");
        if (!response.ok) throw new Error("Failed to fetch categories");

        const data = await response.json();

        // chỉ lấy field "name"
        const categoryNames = data.map((c) => c.name);
        setCategories(["All", ...categoryNames]);
      } catch (error) {
        console.error("❌ Error fetching categories:", error);
      }
    };

    fetchCategories();
  }, []);

  // 🔹 Khi click -> đổi active + gọi parent
  const handleCategoryClick = (cat) => {
    setActiveCategory(cat);
    if (onSelectCategory) onSelectCategory(cat);
  };

  return (
    <div
      className="category-filter d-flex justify-content-center flex-wrap mb-4 shadow-sm rounded-4 py-3"
      style={{
        background: "#fff",
        zIndex: 2,
        position: "relative",
        marginTop: "-40px",
      }}
    >
      {categories.map((cat, index) => (
        <button
          key={index}
          onClick={() => handleCategoryClick(cat)}
          className={`btn mx-2 mb-2 ${
            activeCategory === cat ? "btn-dark text-white" : "btn-outline-dark"
          }`}
          style={{
            borderRadius: "20px",
            padding: "6px 18px",
            fontWeight: "500",
            transition: "all 0.2s ease",
          }}
        >
          {cat}
        </button>
      ))}
    </div>
  );
}

export default CategoryFilter;
