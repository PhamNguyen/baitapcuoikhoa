import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  UserRound,
  BookOpen,
  Save,
  Eye,
  EyeOff,
  Clock,
  Trash2,
} from 'lucide-react';
import { courseApi, userApi } from '../api/elearning';
import { getData } from '../utils/helpers';
import { useAuth } from '../context/AuthContext';
import CourseCard from '../components/CourseCard';
import Loading from '../components/Loading';

const DEFAULT_GROUP = import.meta.env.VITE_MA_NHOM || 'GP01';

const PROFILE_FIELDS = [
  { key: 'taiKhoan', label: 'Tài khoản', type: 'text', lockWhenEdit: true },
  { key: 'hoTen', label: 'Họ tên', type: 'text' },
  { key: 'email', label: 'Email', type: 'email' },
  { key: 'soDT', label: 'Số điện thoại', type: 'tel' },
  { key: 'matKhau', label: 'Mật khẩu', type: 'password' },
];

function extractCourses(raw) {
  if (Array.isArray(raw)) return raw;
  if (Array.isArray(raw?.chiTietKhoaHocGhiDanh)) return raw.chiTietKhoaHocGhiDanh;
  return [];
}

function getCourseCode(item) {
  return item?.maKhoaHoc || item?.MaKhoaHoc || '';
}

function getCourseName(item) {
  return item?.tenKhoaHoc || item?.TenKhoaHoc || getCourseCode(item);
}

export default function Profile({ myCourses = false }) {
  const { user, login } = useAuth();

  const [profile, setProfile] = useState(user || {});
  const [savedProfile, setSavedProfile] = useState(user || {});
  const [courses, setCourses] = useState([]);
  const [pendingCourses, setPendingCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [edit, setEdit] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('info'); // 'info' | 'success' | 'error'
  const [busy, setBusy] = useState(false);
  const [cancelingCode, setCancelingCode] = useState('');

  const loadMyCourses = useCallback(async (account, isActive = () => true) => {
    setLoading(true);
    setMessage('');
    try {
      const [approvedRes, pendingRes] = await Promise.allSettled([
        userApi.approvedCourses(account),
        userApi.pendingCourses ? userApi.pendingCourses(account) : Promise.resolve(null),
      ]);

      if (!isActive()) return;

      if (approvedRes.status === 'fulfilled') {
        setCourses(extractCourses(getData(approvedRes.value)));
      } else {
        setCourses([]);
      }

      if (pendingRes.status === 'fulfilled' && pendingRes.value) {
        setPendingCourses(extractCourses(getData(pendingRes.value)));
      } else {
        setPendingCourses([]);
      }
    } catch {
      if (isActive()) {
        setCourses([]);
        setPendingCourses([]);
      }
    } finally {
      if (isActive()) setLoading(false);
    }
  }, []);

  useEffect(() => {
    const account = user?.taiKhoan;
    if (!account) {
      setLoading(false);
      return;
    }

    let active = true;
    setMessage('');
    setMessageType('info');
    setEdit(false);
    setShowPassword(false);

    if (myCourses) {
      loadMyCourses(account, () => active);
    } else {
      setLoading(true);
      userApi
        .profile(account)
        .then((res) => {
          if (!active) return;
          const data = getData(res);
          const merged = {
            ...user,
            ...(data && typeof data === 'object' ? data : {}),
            soDT: data?.soDT || data?.soDt || user?.soDT || '',
            accessToken: user?.accessToken || data?.accessToken,
          };
          setProfile(merged);
          setSavedProfile(merged);
        })
        .catch(() => {
          if (active && user) {
            setProfile(user);
            setSavedProfile(user);
          }
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    }

    return () => {
      active = false;
    };
  }, [myCourses, user?.taiKhoan, loadMyCourses]);

  const handleToggleEdit = () => {
    setMessage('');
    setMessageType('info');
    setShowPassword(false);
    if (edit) {
      setProfile(savedProfile);
      setEdit(false);
    } else {
      setEdit(true);
    }
  };

  const handleFieldChange = (key, value) => {
    setProfile((prev) => ({ ...prev, [key]: value }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setMessage('');

    const hoTen = (profile.hoTen || '').trim();
    const email = (profile.email || '').trim();
    const soDT = (profile.soDT || '').trim();
    const matKhau = profile.matKhau || '';

    if (!hoTen || !email || !soDT || !matKhau) {
      setMessageType('error');
      setMessage('Vui lòng điền đầy đủ thông tin hồ sơ.');
      return;
    }

    if (!/^\S+@\S+\.\S+$/.test(email)) {
      setMessageType('error');
      setMessage('Email không hợp lệ.');
      return;
    }

    if (!/^[0-9]{9,11}$/.test(soDT)) {
      setMessageType('error');
      setMessage('Số điện thoại phải gồm 9–11 chữ số.');
      return;
    }

    if (matKhau.length < 6) {
      setMessageType('error');
      setMessage('Mật khẩu cần tối thiểu 6 ký tự.');
      return;
    }

    setBusy(true);

    const updatedPayload = {
      ...savedProfile,
      ...profile,
      taiKhoan: savedProfile?.taiKhoan || profile?.taiKhoan || user?.taiKhoan,
      hoTen,
      email,
      soDT,
      matKhau,
      maLoaiNguoiDung:
        profile.maLoaiNguoiDung ||
        savedProfile?.maLoaiNguoiDung ||
        user?.maLoaiNguoiDung ||
        'HV',
      maNhom:
        profile.maNhom || savedProfile?.maNhom || user?.maNhom || DEFAULT_GROUP,
    };

    try {
      await userApi.update(updatedPayload);
      const nextUser = {
        ...user,
        ...updatedPayload,
        accessToken: user?.accessToken || updatedPayload?.accessToken,
      };
      login(nextUser);
      setProfile(nextUser);
      setSavedProfile(nextUser);
      setEdit(false);
      setShowPassword(false);
      setMessageType('success');
      setMessage('Cập nhật thông tin thành công.');
    } catch (err) {
      setMessageType('error');
      setMessage(err.message || 'Cập nhật thông tin thất bại.');
    } finally {
      setBusy(false);
    }
  };

  const handleCancelEnrollment = async (courseCode) => {
    if (!courseCode || !user?.taiKhoan) return;
    if (!window.confirm('Bạn có chắc muốn hủy đăng ký khóa học này?')) return;

    setCancelingCode(courseCode);
    setMessage('');
    try {
      await courseApi.cancel({
        maKhoaHoc: courseCode,
        taiKhoan: user.taiKhoan,
      });
      setMessageType('success');
      setMessage('Đã hủy đăng ký khóa học.');
      await loadMyCourses(user.taiKhoan);
    } catch (err) {
      setMessageType('error');
      setMessage(err.message || 'Hủy đăng ký khóa học thất bại.');
    } finally {
      setCancelingCode('');
    }
  };

  if (loading) {
    return (
      <div className="container page-section">
        <Loading />
      </div>
    );
  }

  const displayName =
    profile?.hoTen || user?.hoTen || user?.taiKhoan || 'Người dùng';
  const avatarLetter = displayName.slice(0, 1).toUpperCase();
  const roleLabel =
    (profile?.maLoaiNguoiDung || user?.maLoaiNguoiDung) === 'GV'
      ? 'Giáo vụ'
      : 'Học viên';

  return (
    <section className="page-section container">
      <div className="page-title">
        <span className="eyebrow dark">TÀI KHOẢN CỦA BẠN</span>
        <h1>{myCourses ? 'Khóa học của tôi' : 'Thông tin cá nhân'}</h1>
        <p>Quản lý hồ sơ và hành trình học tập của bạn tại CyberSoft.</p>
      </div>

      <div className="profile-tabs">
        <Link className={!myCourses ? 'active' : ''} to="/tai-khoan">
          <UserRound size={17} aria-hidden="true" /> Thông tin cá nhân
        </Link>
        <Link className={myCourses ? 'active' : ''} to="/khoa-hoc-cua-toi">
          <BookOpen size={17} aria-hidden="true" /> Khóa học của tôi
        </Link>
      </div>

      {myCourses ? (
        <>
          {message && (
            <div
              className={
                messageType === 'error' ? 'error-message' : 'form-message'
              }
            >
              {message}
            </div>
          )}

          {pendingCourses.length > 0 && (
            <div className="admin-panel" style={{ marginBottom: '1.5rem' }}>
              <div className="panel-heading">
                <div>
                  <h2>
                    <Clock size={18} aria-hidden="true" /> Khóa học chờ xác nhận (
                    {pendingCourses.length})
                  </h2>
                  <p>Các khóa học bạn đã đăng ký và đang chờ hệ thống duyệt.</p>
                </div>
              </div>
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Mã khóa học</th>
                      <th>Tên khóa học</th>
                      <th>Thao tác</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pendingCourses.map((item, idx) => {
                      const code = getCourseCode(item);
                      return (
                        <tr key={code || idx}>
                          <td>{code}</td>
                          <td>
                            <Link to={`/khoa-hoc/${code}`}>
                              <b>{getCourseName(item)}</b>
                            </Link>
                          </td>
                          <td>
                            <button
                              type="button"
                              className="btn btn-outline btn-sm"
                              disabled={cancelingCode === code}
                              onClick={() => handleCancelEnrollment(code)}
                            >
                              <Trash2 size={15} aria-hidden="true" />{' '}
                              {cancelingCode === code
                                ? 'Đang hủy...'
                                : 'Hủy đăng ký'}
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {courses.length ? (
            <div className="course-grid">
              {courses.map((c) => (
                <CourseCard key={getCourseCode(c)} course={c} />
              ))}
            </div>
          ) : (
            <div className="empty-state">
              Bạn chưa có khóa học đã được xác nhận ghi danh.{' '}
              <Link to="/khoa-hoc">Khám phá khóa học</Link>
            </div>
          )}
        </>
      ) : (
        <div className="profile-card">
          <div className="profile-card-head">
            <div className="profile-avatar">{avatarLetter}</div>
            <div>
              <h2>{displayName}</h2>
              <span>{roleLabel}</span>
            </div>
            <button
              type="button"
              className="btn btn-outline"
              onClick={handleToggleEdit}
            >
              {edit ? 'Hủy chỉnh sửa' : 'Chỉnh sửa hồ sơ'}
            </button>
          </div>

          <form className="profile-form" onSubmit={handleSave}>
            <div className="form-grid">
              {PROFILE_FIELDS.map(({ key, label, type, lockWhenEdit }) => {
                const isPassword = type === 'password';
                return (
                  <label key={key}>
                    {label}
                    {isPassword ? (
                      <div className="password-wrap">
                        <input
                          disabled={!edit || lockWhenEdit}
                          type={showPassword ? 'text' : 'password'}
                          value={profile[key] || ''}
                          onChange={(e) => handleFieldChange(key, e.target.value)}
                        />
                        {edit && (
                          <button
                            type="button"
                            onClick={() => setShowPassword((prev) => !prev)}
                            aria-label={
                              showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'
                            }
                          >
                            {showPassword ? (
                              <EyeOff aria-hidden="true" />
                            ) : (
                              <Eye aria-hidden="true" />
                            )}
                          </button>
                        )}
                      </div>
                    ) : (
                      <input
                        disabled={!edit || lockWhenEdit}
                        type={type}
                        value={profile[key] || ''}
                        onChange={(e) => handleFieldChange(key, e.target.value)}
                      />
                    )}
                  </label>
                );
              })}
            </div>

            {message && (
              <div
                className={
                  messageType === 'error' ? 'error-message' : 'form-message'
                }
              >
                {message}
              </div>
            )}

            {edit && (
              <button type="submit" className="btn btn-primary" disabled={busy}>
                <Save size={17} aria-hidden="true" />{' '}
                {busy ? 'Đang lưu...' : 'Lưu thay đổi'}
              </button>
            )}
          </form>
        </div>
      )}
    </section>
  );
}