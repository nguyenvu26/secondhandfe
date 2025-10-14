import React from 'react';
import './Footer.css';

const Footer = () => {
  return (
    <footer className="footer">
      <div className="footer-content">
        <div className="footer-section">
          <h3>Recloop Mart</h3>
          <p>
            Nền tảng mua bán hàng cũ an toàn và tiện lợi. Chúng tôi cung cấp giải pháp tối ưu để kết nối người bán một cách đáng tin cậy.
          </p>
        </div>

        <div className="footer-section">
          <h4>Dịch Vụ</h4>
          <ul>
            <li><a href="/">Sản phẩm</a></li>
            <li><a href="/about">Về chúng tôi</a></li>
            <li><a href="/contact">Liên hệ</a></li>
            <li><a href="/faq">FAQ</a></li>
          </ul>
        </div>

        <div className="footer-section">
          <h4>Hỗ Trợ</h4>
          <ul>
            <li><a href="/faq">Câu hỏi thường gặp</a></li>
            <li><a href="/support">Hỗ trợ khách hàng</a></li>
            <li><a href="tel:0389761025">Hotline: 0389761025</a></li>
            <li><a href="/chat">Chat trực tuyến</a></li>
          </ul>
        </div>

        <div className="footer-section">
          <h4>Pháp Lý</h4>
          <ul>
            <li><a href="/privacy">Chính sách bảo mật</a></li>
            <li><a href="/terms">Điều khoản sử dụng</a></li>
            <li><a href="/service-terms">Điều khoản dịch vụ</a></li>
            <li><a href="/return-policy">Chính sách trả hàng</a></li>
          </ul>
        </div>
      </div>

      <div className="footer-bottom">
        <p>&copy; 2025 Recloop Mart. Tất cả quyền được bảo lưu.</p>
        <div className="footer-links">
          <a href="/privacy">Privacy Policy</a>
          <a href="/terms">Terms of Use</a>
          <a href="/faq">FAQ</a>
          <a href="/contact">Contact</a>
        </div>
      </div>
    </footer>
  );
};

export default Footer;