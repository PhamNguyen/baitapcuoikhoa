import { useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import {
  BookOpen,
  Eye,
  Users,
  CalendarDays,
  CheckCircle2,
  ArrowLeft,
  Star,
  Share2,
  Check,
  Clock,
  ShieldCheck,
} from 'lucide-react';
import { courseApi, userApi } from '../api/elearning';
import { courseImage, getData } from '../utils/helpers';
import { useAuth } from '../context/AuthContext';
import Loading from '../components/Loading';

const COURSE_HIGHLIGHTS = [
  'Nội dung học tập theo lộ trình rõ ràng, dễ bám sát',
  'Kiến thức có tính ứng dụng cao vào thực tế',
  'Học tập linh hoạt theo tiến độ cá nhân',
];

const ENROLL_BENEFITS = [
  'Học tập linh hoạt mọi lúc',
  'Theo dõi tiến độ học tập',
  'Hỗ trợ học viên xuyên suốt',
];

function extractList(res) {
  const raw = getData(res);
  if (Array.isArray(raw)) return raw;
  if (Array.isArray(raw?.chiTietKhoaHocGhiDanh)) return raw.chiTietKhoaHocGhiDanh;
  return [];
}

function hasCourseCode(list, code) {
  const target = String(code || '').trim().toLowerCase();
  if (!target) return false;
  return list.some(
    (item) =>
      String(item?.maKhoaHoc || item?.MaKhoaHoc || '')
        .trim()
        .toLowerCase() === target
  );
}

export default function CourseDetail() {
  const { maKhoaHoc } = useParams();
  const { user, isLoggedIn } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('info'); // 'info' | 'success' | 'error'
  const [enrollmentState, setEnrollmentState] = useState('none'); // 'none' | 'pending' | 'approved'
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setCourse(null);
    setMessage('');
    setMessageType('info');
    setEnrollmentState('none');
    setCopied(false);

    const account = user?.taiKhoan;

    const detailPromise = courseApi.detail(maKhoaHoc);
    const enrollmentPromise =
      isLoggedIn && account
        ? Promise.allSettled([
            userApi.approvedCourses ? userApi.approvedCourses(account) : Promise.resolve(null),
            userApi.pendingCourses ? userApi.pendingCourses(account) : Promise.resolve(null),
          ])
        : Promise.resolve(null);

    Promise.all([detailPromise, enrollmentPromise])
      .then(([detailRes, enrollRes]) => {
        if (!active) return;
        setCourse(getData(detailRes));

        if (Array.isArray(enrollRes)) {
          const [approvedSettled, pendingSettled] = enrollRes;
          const approvedList =
            approvedSettled?.status === 'fulfilled'
              ? extractList(approvedSettled.value)
              : [];
          const pendingList =
            pendingSettled?.status === 'fulfilled'
              ? extractList(pendingSettled.value)
              : [];

          if (hasCourseCode(approvedList, maKhoaHoc)) {
            setEnrollmentState('approved');
          } else if (hasCourseCode(pendingList, maKhoaHoc)) {
            setEnrollmentState('pending');
          }
        }
      })
      .catch((err) => {
        if (!active) return;
        setMessage(err.message || 'Không thể tải chi tiết khóa học.');
        setMessageType('error');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [maKhoaHoc, isLoggedIn, user?.taiKhoan]);

  const handleEnroll = async () => {
    if (!isLoggedIn) {
      navigate('/dang-nhap', { state: { from: location } });
      return;
    }

    if (enrollmentState === 'approved' || enrollmentState === 'pending') {
      return;
    }

    setBusy(true);
    setMessage('');
    try {
      await courseApi.requestEnrollment({
        maKhoaHoc,
        taiKhoan: user.taiKhoan,
      });
      setEnrollmentState('pending');
      setMessageType('success');
      setMessage(
        'Đăng ký khóa học thành công. Yêu cầu của bạn đang chờ xác nhận.'
      );
    } catch (err) {
      setMessageType('error');
      setMessage(err.message || 'Đăng ký khóa học thất bại.');
    } finally {
      setBusy(false);
    }
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const handleImageError = (e) => {
    e.currentTarget.onerror = null;
    e.currentTarget.src = courseImage();
  };

  if (loading) {
    return (
      <div className="container page-section">
        <Loading />
      </div>
    );
  }

  if (!course) {
    return (
      <div className="container page-section">
        <div className="empty-state">
          <p>Không tải được thông tin khóa học.{message ? ` ${message}` : ''}</p>
          <button
            type="button"
            className="btn btn-outline"
            onClick={() => navigate('/khoa-hoc')}
          >
            Xem danh sách khóa học
          </button>
        </div>
      </div>
    );
  }

  const categoryName =
    course.danhMucKhoaHoc?.tenDanhMucKhoaHoc || 'CYBERSOFT ACADEMY';
  const instructorName = course.nguoiTao?.hoTen || 'CyberSoft Academy';
  const authorInitials = instructorName
    .trim()
    .split(/\s+/)
    .slice(-2)
    .map((part) => part[0] || '')
    .join('')
    .toUpperCase() || 'CS';
  const description =
    course.moTa?.trim() || 'Nội dung khóa học đang được cập nhật.';
  const rating = Number(course.danhGia);

  const renderEnrollButtonContent = () => {
    if (busy) return 'Đang xử lý...';
    if (enrollmentState === 'approved') {
      return (
        <>
          <ShieldCheck size={18} aria-hidden="true" /> Đã ghi danh khóa học
        </>
      );
    }
    if (enrollmentState === 'pending') {
      return (
        <>
          <Clock size={18} aria-hidden="true" /> Đang chờ xác nhận
        </>
      );
    }
    return 'Đăng ký khóa học';
  };

  return (
    <section className="detail-page">
      <div className="container">
        <div className="detail-topbar">
          <button
            type="button"
            className="back-link"
            onClick={() => navigate(-1)}
          >
            <ArrowLeft size={17} aria-hidden="true" /> Quay lại
          </button>

          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={handleCopyLink}
          >
            {copied ? (
              <>
                <Check size={16} aria-hidden="true" /> Đã sao chép link
              </>
            ) : (
              <>
                <Share2 size={16} aria-hidden="true" /> Chia sẻ khóa học
              </>
            )}
          </button>
        </div>

        <div className="detail-grid">
          <div className="detail-main">
            <span className="eyebrow dark">{categoryName}</span>
            <h1>{course.tenKhoaHoc}</h1>
            <p className="detail-description">{description}</p>

            <div className="detail-meta">
              <span>
                <Eye aria-hidden="true" /> {course.luotXem || 0} lượt xem
              </span>
              <span>
                <Users aria-hidden="true" /> {course.soLuongHocVien || 0} học viên
              </span>
              <span>
                <CalendarDays aria-hidden="true" />{' '}
                {course.ngayTao || 'Đang cập nhật'}
              </span>
              {rating > 0 && (
                <span>
                  <Star aria-hidden="true" /> {rating}/5 đánh giá
                </span>
              )}
            </div>

            <div className="detail-author">
              <div className="author-avatar">{authorInitials}</div>
              <div>
                <small>Giảng viên / Người tạo</small>
                <b>{instructorName}</b>
              </div>
            </div>

            <div className="detail-content">
              <h2>
                <BookOpen aria-hidden="true" /> Giới thiệu khóa học
              </h2>
              <p>{description}</p>
              <ul>
                {COURSE_HIGHLIGHTS.map((item) => (
                  <li key={item}>
                    <CheckCircle2 aria-hidden="true" /> {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <aside className="enroll-card">
            <img
              src={courseImage(course.hinhAnh)}
              alt={course.tenKhoaHoc}
              onError={handleImageError}
            />

            <div className="enroll-body">
              <span className="badge-soft">Khóa học trực tuyến</span>
              <h3>Sẵn sàng bắt đầu?</h3>
              <p>Đăng ký tham gia khóa học để phát triển kỹ năng của bạn.</p>

              <button
                type="button"
                className={`btn btn-block ${
                  enrollmentState === 'approved' ? 'btn-outline' : 'btn-primary'
                }`}
                disabled={
                  busy ||
                  enrollmentState === 'approved' ||
                  enrollmentState === 'pending'
                }
                onClick={handleEnroll}
              >
                {renderEnrollButtonContent()}
              </button>

              {message && (
                <div
                  className={
                    messageType === 'error' ? 'error-message' : 'form-message'
                  }
                >
                  {message}
                </div>
              )}

              <div className="enroll-points">
                {ENROLL_BENEFITS.map((point) => (
                  <span key={point}>
                    <CheckCircle2 aria-hidden="true" /> {point}
                  </span>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}