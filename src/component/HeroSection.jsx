import React from "react";
import "./HeroSection.css";

function HeroSection() {
  return (
    <section className="hero">
      <div className="hero-content">
        <h2>Buy and Sell with Confidence</h2>
        <p>
          Discover great deals on thousands of items from trusted sellers in
          your community
        </p>

        <div className="search-bar">
          <input type="text" placeholder="Search for products..." />
          <button>Search</button>
        </div>
      </div>
    </section>
  );
}

export default HeroSection;
