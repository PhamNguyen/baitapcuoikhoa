import React, { useEffect } from 'react';
import { BrowserRouter, Link, Route, Routes, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import MainLayout from './layouts/MainLayout';
import AdminLayout from './layouts/AdminLayout';
import Home from './pages/Home';
import Courses from './pages/Courses';
import CourseDetail from './pages/CourseDetail';
import { Login, Register } from './pages/Auth';
import Profile from './pages/Profile';
import {
  Dashboard,
  CourseManager,
  UserManager,
  CourseForm,
  UserForm,
  CourseEnrollment,
  UserEnrollment,
} from './pages/Admin';
import { RequireAuth, RequireAdmin } from './components/Protected';

function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname]);

  return null;
}

class AppErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    console.error('Lỗi giao diện E-Learning:', error, info);
  }

  handleReload = () => {
    window.location.reload();
  };

  handleGoHome = () => {
    window.location.href = '/';
  };

  render() {
    if (this.state.hasError) {
      return (
        <div
          style={{
            maxWidth: 720,
            margin: '12vh auto',
            padding: 32,
            fontFamily: 'Arial, sans-serif',
            textAlign: 'center',
          }}
        >
          <h1>Không thể hiển thị trang</h1>
          <p>
            Ứng dụng gặp lỗi khi dựng giao diện. Hãy tải lại trang hoặc quay về
            trang chủ.
          </p>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
            <button
              type="button"
              onClick={this.handleReload}
              style={{
                padding: '12px 20px',
                border: 0,
                borderRadius: 8,
                background: '#5b4bdb',
                color: '#fff',
                cursor: 'pointer',
              }}
            >
              Tải lại trang
            </button>
            <button
              type="button"
              onClick={this.handleGoHome}
              style={{
                padding: '12px 20px',
                border: '1px solid #d1d5db',
                borderRadius: 8,
                background: '#fff',
                color: '#111827',
                cursor: 'pointer',
              }}
            >
              Về trang chủ
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

function NotFound() {
  return (
    <div className="container page-section empty-state">
      <h2>Không tìm thấy trang</h2>
      <p>Đường dẫn bạn truy cập không tồn tại hoặc đã được thay đổi.</p>
      <Link to="/">Về trang chủ</Link>
    </div>
  );
}

export default function App() {
  return (
    <AppErrorBoundary>
      <BrowserRouter>
        <ScrollToTop />
        <AuthProvider>
          <Routes>
            <Route element={<MainLayout />}>
              <Route index element={<Home />} />
              <Route path="khoa-hoc" element={<Courses />} />
              <Route path="khoa-hoc/:maKhoaHoc" element={<CourseDetail />} />
              <Route path="danh-muc/:maDanhMuc" element={<Courses />} />
              <Route path="tim-kiem" element={<Courses />} />
              <Route path="chi-tiet/:maKhoaHoc" element={<CourseDetail />} />
              <Route path="dang-nhap" element={<Login />} />
              <Route path="dang-ky" element={<Register />} />
              <Route
                path="tai-khoan"
                element={
                  <RequireAuth>
                    <Profile />
                  </RequireAuth>
                }
              />
              <Route
                path="khoa-hoc-cua-toi"
                element={
                  <RequireAuth>
                    <Profile myCourses />
                  </RequireAuth>
                }
              />
            </Route>

            <Route
              path="/admin"
              element={
                <RequireAdmin>
                  <AdminLayout />
                </RequireAdmin>
              }
            >
              <Route index element={<Dashboard />} />
              <Route path="khoa-hoc" element={<CourseManager />} />
              <Route path="khoa-hoc/them" element={<CourseForm />} />
              <Route path="khoa-hoc/sua/:id" element={<CourseForm />} />
              <Route path="khoa-hoc/:id/ghi-danh" element={<CourseEnrollment />} />
              <Route path="nguoi-dung" element={<UserManager />} />
              <Route path="nguoi-dung/them" element={<UserForm />} />
              <Route path="nguoi-dung/sua/:id" element={<UserForm />} />
              <Route path="nguoi-dung/:id/ghi-danh" element={<UserEnrollment />} />
            </Route>

            <Route path="*" element={<NotFound />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </AppErrorBoundary>
  );
}