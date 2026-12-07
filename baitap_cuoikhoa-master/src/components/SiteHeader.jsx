import { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Search,
  GraduationCap,
  Menu,
  X,
  UserRound,
  LogOut,
  BookOpen,
} from 'lucide-react';
import { courseApi } from '../api/elearning';
import { getData } from '../utils/helpers';
import { useAuth } from '../context/AuthContext';

export default function SiteHeader() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [categories, setCategories] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    let active = true;

    courseApi
      .categories()
      .then((res) => {
        if (!active) return;
        const data = getData(res);
        setCategories(Array.isArray(data) ? data : []);
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, []);

  const closeMenu = () => setMenuOpen(false);

  const handleSearch = (e) => {
    e.preventDefault();
    const trimmed = searchTerm.trim();
    if (!trimmed) return;

    closeMenu();
    navigate(`/tim-kiem?tuKhoa=${encodeURIComponent(trimmed)}`);
  };

  const handleLogout = () => {
    closeMenu();
    logout();
    navigate('/');
  };

  const displayName = user?.hoTen || user?.taiKhoan || 'Người dùng';
  const avatarLetter = displayName.slice(0, 1).toUpperCase();
  const isInstructor = user?.maLoaiNguoiDung === 'GV';

  return (
    <header className="site-header">
      <div className="container nav-wrap">
        <Link to="/" className="brand" onClick={closeMenu}>
          <span className="brand-mark">
            <GraduationCap size={25} aria-hidden="true" />
          </span>
          <span>
            CYBER<span>SOFT</span>
            <small>LEARNING ACADEMY</small>
          </span>
        </Link>

        <button
          type="button"
          className="mobile-toggle"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-label={menuOpen ? 'Đóng menu' : 'Mở menu'}
          aria-expanded={menuOpen}
        >
          {menuOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
        </button>

        <nav
          className={menuOpen ? 'main-nav show' : 'main-nav'}
          aria-label="Điều hướng chính"
        >
          <NavLink to="/" end onClick={closeMenu}>
            Trang chủ
          </NavLink>

          <div className="nav-dropdown">
            <span>Danh mục khóa học</span>
            <div className="dropdown-menu">
              {categories.map((cat) => (
                <Link
                  key={cat.maDanhMuc}
                  to={`/danh-muc/${cat.maDanhMuc}`}
                  onClick={closeMenu}
                >
                  {cat.tenDanhMuc}
                </Link>
              ))}
            </div>
          </div>

          <NavLink to="/khoa-hoc" onClick={closeMenu}>
            Khóa học
          </NavLink>
        </nav>

        <form className="nav-search" onSubmit={handleSearch}>
          <input
            type="search"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Tìm khóa học..."
            aria-label="Tìm khóa học"
          />
          <button type="submit" aria-label="Tìm kiếm">
            <Search size={18} aria-hidden="true" />
          </button>
        </form>

        <div className="nav-actions">
          {user ? (
            <div className="user-menu">
              <Link
                to="/tai-khoan"
                className="avatar"
                onClick={closeMenu}
                aria-label={`Tài khoản ${displayName}`}
              >
                {avatarLetter}
              </Link>
              <div className="user-pop">
                <b>{displayName}</b>
                <Link to="/tai-khoan" onClick={closeMenu}>
                  <UserRound size={15} aria-hidden="true" /> Tài khoản
                </Link>
                <Link to="/khoa-hoc-cua-toi" onClick={closeMenu}>
                  <BookOpen size={15} aria-hidden="true" /> Khóa học của tôi
                </Link>
                {isInstructor && (
                  <Link to="/admin" onClick={closeMenu}>
                    Quản trị
                  </Link>
                )}
                <button type="button" onClick={handleLogout}>
                  <LogOut size={15} aria-hidden="true" /> Đăng xuất
                </button>
              </div>
            </div>
          ) : (
            <>
              <Link className="btn btn-ghost" to="/dang-nhap" onClick={closeMenu}>
                Đăng nhập
              </Link>
              <Link className="btn btn-primary" to="/dang-ky" onClick={closeMenu}>
                Đăng ký
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}