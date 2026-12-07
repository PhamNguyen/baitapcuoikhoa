import { Link } from 'react-router-dom';
import { GraduationCap, MapPin, Phone, Mail } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div>
          <Link to="/" className="brand footer-brand">
            <span className="brand-mark">
              <GraduationCap />
            </span>
            <span>
              CYBER<span>SOFT</span>
              <small>LEARNING ACADEMY</small>
            </span>
          </Link>
          <p>
            Nền tảng học tập trực tuyến giúp bạn chủ động nâng cấp kỹ năng và phát triển sự nghiệp công nghệ.
          </p>
        </div>

        <nav aria-label="Khám phá">
          <h4>Khám phá</h4>
          <Link to="/">Trang chủ</Link>
          <Link to="/khoa-hoc">Tất cả khóa học</Link>
          <Link to="/dang-ky">Tạo tài khoản</Link>
        </nav>

        <div>
          <h4>Liên hệ</h4>
          <p>
            <MapPin size={16} aria-hidden="true" /> TP. Hồ Chí Minh
          </p>
          <p>
            <Phone size={16} aria-hidden="true" />{' '}
            <a href="tel:19000000">1900 0000</a>
          </p>
          <p>
            <Mail size={16} aria-hidden="true" />{' '}
            <a href="mailto:support@cybersoft.edu.vn">support@cybersoft.edu.vn</a>
          </p>
        </div>
      </div>

      <div className="copyright">
        © 2026 CyberSoft E-Learning. All rights reserved.
      </div>
    </footer>
  );
}