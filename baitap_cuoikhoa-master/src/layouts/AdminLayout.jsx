import { Outlet, NavLink, useNavigate, Link } from 'react-router-dom';
import {
  LayoutDashboard,
  BookOpen,
  Users,
  LogOut,
  GraduationCap,
  ArrowLeft,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const ADMIN_MENU = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/khoa-hoc', label: 'Quản lý khóa học', icon: BookOpen },
  { to: '/admin/nguoi-dung', label: 'Quản lý người dùng', icon: Users },
];

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const displayName = user?.hoTen || user?.taiKhoan || 'Admin';
  const avatarLetter = displayName.slice(0, 1).toUpperCase();

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <Link to="/" className="admin-logo">
          <GraduationCap aria-hidden="true" />
          <b>
            CYBER<span>SOFT</span>
          </b>
        </Link>

        <small className="sidebar-label">WORKSPACE</small>

        <nav aria-label="Menu quản trị">
          {ADMIN_MENU.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end}>
              <Icon aria-hidden="true" /> {label}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <Link to="/">
            <ArrowLeft aria-hidden="true" /> Về trang học viên
          </Link>
          <button type="button" onClick={handleLogout}>
            <LogOut aria-hidden="true" /> Đăng xuất
          </button>
        </div>
      </aside>

      <div className="admin-main">
        <header className="admin-topbar">
          <div>
            <span>Hệ thống quản trị</span>
            <b>Xin chào, {displayName}</b>
          </div>
          <div className="admin-user-avatar" title={displayName}>
            {avatarLetter}
          </div>
        </header>

        <main className="admin-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}