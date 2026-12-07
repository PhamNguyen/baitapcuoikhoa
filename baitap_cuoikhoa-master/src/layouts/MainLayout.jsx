import { useEffect, useRef, useState } from 'react';
import { Link, Outlet } from 'react-router-dom';
import {
  ChevronDown,
  ChevronRight,
  Layers,
  Eye,
  Users,
  Star,
  UserCheck,
  ArrowUpRight,
} from 'lucide-react';
import SiteHeader from '../components/SiteHeader';
import Footer from '../components/Footer';
import { courseApi } from '../api/elearning';
import { courseImage, getData } from '../utils/helpers';
import { FALLBACK_COURSES } from '../data/fallbackCourses';

function toArray(raw) {
  return Array.isArray(raw) ? raw : [];
}

function getCategoryId(cat) {
  return cat?.maDanhMuc || cat?.maDanhMucKhoaHoc || '';
}

function getCategoryName(cat) {
  return cat?.tenDanhMuc || cat?.tenDanhMucKhoaHoc || getCategoryId(cat);
}

function getCourseCode(course) {
  return course?.maKhoaHoc || course?.MaKhoaHoc || '';
}

function getCourseName(course) {
  return course?.tenKhoaHoc || course?.TenKhoaHoc || getCourseCode(course);
}

function matchCategory(course, catId) {
  const target = String(catId || '').trim().toLowerCase();
  const c1 = String(course?.danhMucKhoaHoc?.maDanhMucKhoaHoc || '')
    .trim()
    .toLowerCase();
  const c2 = String(course?.maDanhMucKhoaHoc || '').trim().toLowerCase();
  const c3 = String(course?.maDanhMuc || '').trim().toLowerCase();
  return c1 === target || c2 === target || c3 === target;
}

function CourseInfoPreview({ course, onClose }) {
  if (!course) {
    return (
      <div
        style={{
          padding: 16,
          color: '#64748b',
          fontSize: 13,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: 220,
          textAlign: 'center',
        }}
      >
        Di chuột hoặc chọn một khóa học để xem thông tin chi tiết.
      </div>
    );
  }

  const code = getCourseCode(course);
  const name = getCourseName(course);
  const categoryName =
    course?.danhMucKhoaHoc?.tenDanhMucKhoaHoc ||
    course?.tenDanhMucKhoaHoc ||
    'Khóa học trực tuyến';
  const instructor =
    course?.nguoiTao?.hoTen ||
    course?.nguoiTao?.taiKhoan ||
    course?.taiKhoanNguoiTao ||
    'CyberSoft Academy';
  const description =
    String(course?.moTa || '').trim() ||
    'Nội dung khóa học đang được cập nhật.';
  const views = course?.luotXem ?? 0;
  const students = course?.soLuongHocVien ?? 0;
  const rating = course?.danhGia ?? 5;

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 10,
        padding: 12,
        background: '#ffffff',
        borderRadius: 10,
        border: '1px solid #e2e8f0',
      }}
    >
      <img
        src={courseImage(course?.hinhAnh)}
        alt={name}
        onError={(e) => {
          e.currentTarget.onerror = null;
          e.currentTarget.src = courseImage();
        }}
        style={{
          width: '100%',
          height: 132,
          objectFit: 'cover',
          borderRadius: 8,
          background: '#f1f5f9',
        }}
      />

      <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
        <span
          style={{
            fontSize: 11,
            fontWeight: 700,
            color: '#5b4bdb',
            background: '#f5f3ff',
            padding: '3px 8px',
            borderRadius: 999,
          }}
        >
          {categoryName}
        </span>
        {code && (
          <span style={{ fontSize: 11, color: '#64748b' }}>Mã: {code}</span>
        )}
      </div>

      <div style={{ fontSize: 15, fontWeight: 700, color: '#0f172a', lineHeight: 1.35 }}>
        {name}
      </div>

      <p
        style={{
          margin: 0,
          fontSize: 12.5,
          color: '#475569',
          lineHeight: 1.45,
          display: '-webkit-box',
          WebkitLineClamp: 3,
          WebkitBoxOrient: 'vertical',
          overflow: 'hidden',
        }}
      >
        {description}
      </p>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: 6,
          padding: '8px 0',
          borderTop: '1px solid #f1f5f9',
          borderBottom: '1px solid #f1f5f9',
          fontSize: 12,
          color: '#334155',
        }}
      >
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
          <Eye size={13} aria-hidden="true" /> {views} xem
        </span>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
          <Users size={13} aria-hidden="true" /> {students} HV
        </span>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
          <Star size={13} aria-hidden="true" /> {rating}/5
        </span>
      </div>

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 8,
          fontSize: 12,
          color: '#475569',
        }}
      >
        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 5,
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}
        >
          <UserCheck size={14} aria-hidden="true" /> {instructor}
        </span>

        <Link
          to={`/chi-tiet/${code}`}
          onClick={onClose}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 3,
            color: '#5b4bdb',
            fontWeight: 600,
            textDecoration: 'none',
            whiteSpace: 'nowrap',
          }}
        >
          Chi tiết <ArrowUpRight size={14} aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}

function CategoryBar() {
  const [categories, setCategories] = useState([]);
  const [allCourses, setAllCourses] = useState([]);
  const [coursesByCat, setCoursesByCat] = useState({});
  const [loadingCat, setLoadingCat] = useState('');
  const [openMenu, setOpenMenu] = useState(false);
  const [activeCatId, setActiveCatId] = useState('');
  const [selectedCourseCode, setSelectedCourseCode] = useState('');
  const wrapperRef = useRef(null);

  useEffect(() => {
    let active = true;

    Promise.allSettled([courseApi.categories(), courseApi.list()]).then(
      ([catRes, courseRes]) => {
        if (!active) return;

        const fetchedCats =
          catRes.status === 'fulfilled' ? toArray(getData(catRes.value)) : [];
        const fetchedCourses =
          courseRes.status === 'fulfilled' ? toArray(getData(courseRes.value)) : [];

        setCategories(fetchedCats);
        setAllCourses(fetchedCourses.length ? fetchedCourses : FALLBACK_COURSES);
      }
    );

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setOpenMenu(false);
        setActiveCatId('');
        setSelectedCourseCode('');
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelectCategory = async (catId) => {
    setActiveCatId(catId);
    setSelectedCourseCode('');
    if (!catId) return;

    if (coursesByCat[catId]) {
      setSelectedCourseCode(getCourseCode(coursesByCat[catId][0]));
      return;
    }

    setLoadingCat(catId);
    try {
      const res = await courseApi.byCategory(catId);
      let list = toArray(getData(res));

      if (!list.length) {
        const source = allCourses.length ? allCourses : FALLBACK_COURSES;
        list = source.filter((item) => matchCategory(item, catId));
      }

      setCoursesByCat((prev) => ({ ...prev, [catId]: list }));
      if (list[0]) setSelectedCourseCode(getCourseCode(list[0]));
    } catch {
      const source = allCourses.length ? allCourses : FALLBACK_COURSES;
      const fallbackList = source.filter((item) => matchCategory(item, catId));
      setCoursesByCat((prev) => ({ ...prev, [catId]: fallbackList }));
      if (fallbackList[0]) setSelectedCourseCode(getCourseCode(fallbackList[0]));
    } finally {
      setLoadingCat('');
    }
  };

  if (!categories.length) return null;

  const activeCourses = coursesByCat[activeCatId] || [];
  const activeCourse =
    activeCourses.find((c) => getCourseCode(c) === selectedCourseCode) ||
    activeCourses[0] ||
    null;

  const closeDropdown = () => {
    setOpenMenu(false);
    setActiveCatId('');
    setSelectedCourseCode('');
  };

  return (
    <div
      style={{
        background: '#ffffff',
        borderBottom: '1px solid #e5e7eb',
        position: 'relative',
        zIndex: 40,
      }}
    >
      <div
        className="container"
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 16,
          minHeight: 46,
          flexWrap: 'wrap',
        }}
      >
        <div
          ref={wrapperRef}
          style={{ position: 'relative', display: 'inline-block', padding: '6px 0' }}
          onMouseLeave={closeDropdown}
        >
          <button
            type="button"
            onClick={() => {
              const next = !openMenu;
              setOpenMenu(next);
              if (next && !activeCatId && categories[0]) {
                handleSelectCategory(getCategoryId(categories[0]));
              }
            }}
            onMouseEnter={() => {
              setOpenMenu(true);
              if (!activeCatId && categories[0]) {
                handleSelectCategory(getCategoryId(categories[0]));
              }
            }}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              padding: '8px 14px',
              borderRadius: 8,
              border: '1px solid #e2e8f0',
              background: openMenu ? '#f5f3ff' : '#f8fafc',
              color: openMenu ? '#5b4bdb' : '#0f172a',
              fontWeight: 600,
              fontSize: 14,
              cursor: 'pointer',
            }}
          >
            <Layers size={16} aria-hidden="true" />
            <span>Danh mục khóa học</span>
            <ChevronDown size={15} aria-hidden="true" />
          </button>

          {openMenu && (
            <div
              style={{
                position: 'absolute',
                top: '100%',
                left: 0,
                zIndex: 1000,
                display: 'flex',
                background: '#ffffff',
                borderRadius: 12,
                boxShadow: '0 18px 40px rgba(15, 23, 42, 0.14)',
                border: '1px solid #e5e7eb',
                overflow: 'hidden',
              }}
            >
              {/* Cột 1: Danh sách danh mục */}
              <ul
                style={{
                  listStyle: 'none',
                  margin: 0,
                  padding: 8,
                  minWidth: 220,
                  borderRight: '1px solid #f1f5f9',
                }}
              >
                {categories.map((cat) => {
                  const catId = getCategoryId(cat);
                  const isSelected = activeCatId === catId;
                  return (
                    <li key={catId}>
                      <Link
                        to={`/danh-muc/${catId}`}
                        onMouseEnter={() => handleSelectCategory(catId)}
                        onClick={closeDropdown}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          padding: '10px 12px',
                          borderRadius: 8,
                          textDecoration: 'none',
                          color: isSelected ? '#5b4bdb' : '#1e293b',
                          background: isSelected ? '#f5f3ff' : 'transparent',
                          fontWeight: isSelected ? 600 : 500,
                          fontSize: 14,
                        }}
                      >
                        <span>{getCategoryName(cat)}</span>
                        <ChevronRight size={15} aria-hidden="true" />
                      </Link>
                    </li>
                  );
                })}
              </ul>

              {/* Cột 2: Danh sách khóa học trong danh mục */}
              <div
                style={{
                  minWidth: 270,
                  maxWidth: 300,
                  maxHeight: 390,
                  overflowY: 'auto',
                  padding: 10,
                  background: '#fafafa',
                  borderRight: '1px solid #f1f5f9',
                }}
              >
                <div
                  style={{
                    fontSize: 11,
                    fontWeight: 700,
                    color: '#64748b',
                    padding: '4px 10px 8px',
                    textTransform: 'uppercase',
                    letterSpacing: '0.04em',
                  }}
                >
                  Danh sách khóa học ({activeCourses.length})
                </div>

                {loadingCat === activeCatId ? (
                  <div style={{ padding: '12px 10px', color: '#64748b', fontSize: 14 }}>
                    Đang tải khóa học...
                  </div>
                ) : activeCourses.length ? (
                  <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
                    {activeCourses.map((course) => {
                      const code = getCourseCode(course);
                      const isCurrent = getCourseCode(activeCourse) === code;
                      return (
                        <li key={code}>
                          <Link
                            to={`/chi-tiet/${code}`}
                            onMouseEnter={() => setSelectedCourseCode(code)}
                            onFocus={() => setSelectedCourseCode(code)}
                            onClick={closeDropdown}
                            style={{
                              display: 'block',
                              padding: '9px 10px',
                              borderRadius: 8,
                              textDecoration: 'none',
                              color: isCurrent ? '#5b4bdb' : '#0f172a',
                              background: isCurrent ? '#f5f3ff' : 'transparent',
                              fontSize: 13.5,
                            }}
                          >
                            <div style={{ fontWeight: 600 }}>{getCourseName(course)}</div>
                            <small style={{ color: '#64748b' }}>
                              {course?.soLuongHocVien || 0} học viên • {course?.luotXem || 0} lượt xem
                            </small>
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                ) : (
                  <div style={{ padding: '12px 10px', color: '#64748b', fontSize: 14 }}>
                    Chưa có khóa học nào trong danh mục này.
                  </div>
                )}
              </div>

              {/* Cột 3: Khung hiển thị thông tin khóa học */}
              <div
                style={{
                  width: 310,
                  padding: 10,
                  background: '#f8fafc',
                }}
              >
                <div
                  style={{
                    fontSize: 11,
                    fontWeight: 700,
                    color: '#64748b',
                    padding: '4px 2px 8px',
                    textTransform: 'uppercase',
                    letterSpacing: '0.04em',
                  }}
                >
                  Thông tin khóa học
                </div>
                <CourseInfoPreview course={activeCourse} onClose={closeDropdown} />
              </div>
            </div>
          )}
        </div>

        {/* Các danh mục truy cập nhanh bên cạnh */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 16,
            overflowX: 'auto',
            fontSize: 14,
          }}
        >
          {categories.map((cat) => {
            const catId = getCategoryId(cat);
            return (
              <Link
                key={catId}
                to={`/danh-muc/${catId}`}
                style={{
                  color: '#475569',
                  textDecoration: 'none',
                  whiteSpace: 'nowrap',
                  fontWeight: 500,
                }}
              >
                {getCategoryName(cat)}
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default function MainLayout() {
  return (
    <div className="main-layout">
      <a href="#main-content" className="skip-link">
        Chuyển thẳng tới nội dung chính
      </a>

      <SiteHeader />
      <CategoryBar />

      <main id="main-content" className="main-content" tabIndex={-1}>
        <Outlet />
      </main>

      <Footer />
    </div>
  );
}