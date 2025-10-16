import React from "react";
import "./AboutUs.css";

function AboutUs() {
  return (
    <div className="about-us-page">
      <div className="hero-section">
        <div className="hero-content">
          <h1>Về chúng tôi</h1>
          <p className="hero-subtitle">
            Recloop mart - Nơi kết nối người mua và người bán hàng second-hand một cách dễ dàng và tin cậy
          </p>
        </div>
      </div>

      <div className="container">
        <section className="mission-section">
          <h2>Sứ mệnh của chúng tôi</h2>
          <p>
            Chúng tôi tin rằng việc tái sử dụng đồ cũ không chỉ giúp bảo vệ môi trường mà còn tạo ra
            giá trị kinh tế cho mọi người. Second Hand được sinh ra để tạo nên một cộng đồng nơi mọi
            người có thể dễ dàng trao đổi, mua bán đồ second-hand một cách an toàn và thuận tiện.
          </p>
        </section>

        <section className="values-section">
          <h2>Giá trị cốt lõi</h2>
          <div className="values-grid">
            <div className="value-item">
              <div className="value-icon">🌍</div>
              <h3>Bảo vệ môi trường</h3>
              <p>Giảm thiểu rác thải bằng cách khuyến khích tái sử dụng đồ cũ.</p>
            </div>
            <div className="value-item">
              <div className="value-icon">🤝</div>
              <h3>Tin cậy & An toàn</h3>
              <p>Đảm bảo mọi giao dịch diễn ra một cách minh bạch và bảo mật.</p>
            </div>
            <div className="value-item">
              <div className="value-icon">💰</div>
              <h3>Tiết kiệm chi phí</h3>
              <p>Giúp mọi người tiết kiệm được chi phí khi mua sắm.</p>
            </div>
            <div className="value-item">
              <div className="value-icon">🌱</div>
              <h3>Phát triển bền vững</h3>
              <p>Đóng góp vào một tương lai xanh hơn cho thế hệ mai sau.</p>
            </div>
          </div>
        </section>

        <section className="team-section">
          <h2>Đội ngũ của chúng tôi</h2>
          <p>
            Chúng tôi là một nhóm những người đam mê công nghệ và có chung tầm nhìn về một thế giới
            bền vững hơn. Với kinh nghiệm trong lĩnh vực phát triển phần mềm và thương mại điện tử,
            chúng tôi cam kết mang đến những trải nghiệm tốt nhất cho người dùng.
          </p>
        </section>

        <section className="contact-section">
          <h2>Liên hệ với chúng tôi</h2>
          <p>
            Nếu bạn có bất kỳ câu hỏi nào hoặc muốn hợp tác với chúng tôi, hãy liên hệ qua email:
            <a href="mailto:contact@secondhand.vn"> contact@secondhand.vn</a>
          </p>
        </section>
      </div>
    </div>
  );
}

export default AboutUs;