import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { GraduationCap, Eye, EyeOff, ArrowRight } from 'lucide-react';
import { userApi } from '../api/elearning';
import { getData } from '../utils/helpers';
import { useAuth } from '../context/AuthContext';

const DEFAULT_GROUP = import.meta.env.VITE_MA_NHOM || 'GP01';

const REGISTER_FIELDS = [
  { name: 'taiKhoan', label: 'Tài khoản', type: 'text', autoComplete: 'username' },
  { name: 'hoTen', label: 'Họ và tên', type: 'text', autoComplete: 'name' },
  { name: 'email', label: 'Email', type: 'email', autoComplete: 'email' },
  { name: 'soDT', label: 'Số điện thoại', type: 'tel', autoComplete: 'tel' },
  { name: 'matKhau', label: 'Mật khẩu', type: 'password', autoComplete: 'new-password' },
  { name: 'confirm', label: 'Nhập lại mật khẩu', type: 'password', autoComplete: 'new-password' },
];

function AuthShell({ title, subtitle, children }) {
  return (
    <section className="auth-page">
      <div className="auth-decoration" aria-hidden="true">
        <span />
        <span />
        <span />
      </div>

      <div className="auth-card">
        <Link to="/" className="brand auth-brand">
          <span className="brand-mark">
            <GraduationCap aria-hidden="true" />
          </span>
          <span>
            CYBER<span>SOFT</span>
            <small>LEARNING ACADEMY</small>
          </span>
        </Link>

        <h1>{title}</h1>
        <p>{subtitle}</p>
        {children}
      </div>
    </section>
  );
}

export function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [form, setForm] = useState({ taiKhoan: '', matKhau: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const notice = location.state?.notice || '';
  const from = location.state?.from;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const taiKhoan = form.taiKhoan.trim();
    const matKhau = form.matKhau;

    if (!taiKhoan || !matKhau) {
      setError('Vui lòng nhập tài khoản và mật khẩu.');
      return;
    }

    setBusy(true);
    try {
      const res = await userApi.login({ taiKhoan, matKhau });
      const userData = getData(res);
      login(userData);

      const fallbackPath = userData?.maLoaiNguoiDung === 'GV' ? '/admin' : '/';
      const target = from
        ? `${from.pathname || '/'}${from.search || ''}${from.hash || ''}`
        : fallbackPath;

      navigate(target, { replace: true });
    } catch (err) {
      setError(err.message || 'Đăng nhập thất bại.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthShell
      title="Chào mừng trở lại"
      subtitle="Đăng nhập để tiếp tục hành trình học tập của bạn."
    >
      <form onSubmit={handleSubmit} className="auth-form">
        {notice && !error && <div className="form-message">{notice}</div>}

        <label>
          Tài khoản
          <input
            name="taiKhoan"
            value={form.taiKhoan}
            onChange={handleChange}
            placeholder="Nhập tài khoản"
            autoComplete="username"
          />
        </label>

        <label>
          Mật khẩu
          <div className="password-wrap">
            <input
              name="matKhau"
              type={showPassword ? 'text' : 'password'}
              value={form.matKhau}
              onChange={handleChange}
              placeholder="Nhập mật khẩu"
              autoComplete="current-password"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
            >
              {showPassword ? (
                <EyeOff aria-hidden="true" />
              ) : (
                <Eye aria-hidden="true" />
              )}
            </button>
          </div>
        </label>

        {error && <div className="error-message">{error}</div>}

        <button
          type="submit"
          className="btn btn-primary btn-block btn-lg"
          disabled={busy}
        >
          {busy ? 'Đang đăng nhập...' : 'Đăng nhập'}{' '}
          <ArrowRight size={18} aria-hidden="true" />
        </button>
      </form>

      <p className="auth-switch">
        Chưa có tài khoản? <Link to="/dang-ky">Đăng ký ngay</Link>
      </p>
    </AuthShell>
  );
}

export function Register() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    taiKhoan: '',
    matKhau: '',
    confirm: '',
    hoTen: '',
    email: '',
    soDT: '',
  });
  const [visiblePasswords, setVisiblePasswords] = useState({
    matKhau: false,
    confirm: false,
  });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const togglePasswordVisibility = (field) => {
    setVisiblePasswords((prev) => ({ ...prev, [field]: !prev[field] }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const taiKhoan = form.taiKhoan.trim();
    const hoTen = form.hoTen.trim();
    const email = form.email.trim();
    const soDT = form.soDT.trim();
    const { matKhau, confirm } = form;

    if (!taiKhoan || !hoTen || !email || !soDT || !matKhau || !confirm) {
      setError('Vui lòng điền đầy đủ thông tin.');
      return;
    }

    if (/\s/.test(taiKhoan)) {
      setError('Tài khoản không được chứa khoảng trắng.');
      return;
    }

    if (!/^\S+@\S+\.\S+$/.test(email)) {
      setError('Email không hợp lệ.');
      return;
    }

    if (!/^[0-9]{9,11}$/.test(soDT)) {
      setError('Số điện thoại phải gồm 9–11 chữ số.');
      return;
    }

    if (matKhau.length < 6) {
      setError('Mật khẩu cần tối thiểu 6 ký tự.');
      return;
    }

    if (matKhau !== confirm) {
      setError('Mật khẩu nhập lại không khớp.');
      return;
    }

    setBusy(true);
    try {
      await userApi.register({
        taiKhoan,
        matKhau,
        hoTen,
        email,
        soDT,
        maLoaiNguoiDung: 'HV',
        maNhom: DEFAULT_GROUP,
      });

      navigate('/dang-nhap', {
        state: { notice: 'Đăng ký thành công. Vui lòng đăng nhập.' },
      });
    } catch (err) {
      setError(err.message || 'Đăng ký thất bại.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthShell
      title="Tạo tài khoản"
      subtitle="Tham gia cộng đồng học tập CyberSoft ngay hôm nay."
    >
      <form onSubmit={handleSubmit} className="auth-form two-col-form">
        {REGISTER_FIELDS.map(({ name, label, type, autoComplete }) => {
          const isPasswordField = type === 'password';
          const isShown = visiblePasswords[name];

          return (
            <label key={name}>
              {label}
              {isPasswordField ? (
                <div className="password-wrap">
                  <input
                    name={name}
                    type={isShown ? 'text' : 'password'}
                    value={form[name]}
                    onChange={handleChange}
                    placeholder={`Nhập ${label.toLowerCase()}`}
                    autoComplete={autoComplete}
                  />
                  <button
                    type="button"
                    onClick={() => togglePasswordVisibility(name)}
                    aria-label={isShown ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                  >
                    {isShown ? (
                      <EyeOff aria-hidden="true" />
                    ) : (
                      <Eye aria-hidden="true" />
                    )}
                  </button>
                </div>
              ) : (
                <input
                  name={name}
                  type={type}
                  value={form[name]}
                  onChange={handleChange}
                  placeholder={`Nhập ${label.toLowerCase()}`}
                  autoComplete={autoComplete}
                />
              )}
            </label>
          );
        })}

        {error && <div className="error-message span-2">{error}</div>}

        <button
          type="submit"
          className="btn btn-primary btn-block btn-lg span-2"
          disabled={busy}
        >
          {busy ? 'Đang tạo tài khoản...' : 'Đăng ký'}{' '}
          <ArrowRight size={18} aria-hidden="true" />
        </button>
      </form>

      <p className="auth-switch">
        Đã có tài khoản? <Link to="/dang-nhap">Đăng nhập</Link>
      </p>
    </AuthShell>
  );
}