import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import "./App.css";

import Navbar from "./component/Navbar";
import Footer from "./component/Footer";
import Home from "./page/Home";
import Register from "./page/Register";
import Login from "./page/Login";
import Otp from "./page/Otp";
import { AuthProvider } from "./context/AuthContext";
import AddProduct from "./page/AddProduct";
import YourProducts from "./page/YourProducts";
import ProductDetail from "./page/ProductDetail";
import ProfilePage from "./page/ProfilePage";
import WalletPage from "./page/WalletPage";
import AddWallet from "./page/AddWallet";
import Messenger from "./page/Messenger";
import AboutUs from "./page/AboutUs";


function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="App">
          {/* Navbar luôn hiển thị trên mọi trang */}
          <Navbar />

          {/* Các route điều hướng */}
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/register" element={<Register />} />
            <Route path="/login" element={<Login />} />
            <Route path="/otp" element={<Otp />} />
            <Route path="/add-product" element={<AddProduct />} />
            <Route path="/your-products" element={<YourProducts />} />
            <Route path="/product/:id" element={<ProductDetail />} />
            <Route path="/profile" element={<ProfilePage />} />

            {/* ✅ Thêm route ví */}
            <Route path="/wallet" element={<WalletPage />} />
            <Route path="/add-wallet" element={<AddWallet />} />

            <Route path="/messenger" element={<Messenger />} />
            <Route path="/about" element={<AboutUs />} />
          </Routes>

          {/* Footer luôn hiển thị trên mọi trang */}
          <Footer />
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
