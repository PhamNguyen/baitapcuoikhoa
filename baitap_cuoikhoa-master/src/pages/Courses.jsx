import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, ArrowUpDown, X } from 'lucide-react';
import { courseApi } from '../api/elearning';
import { getData } from '../utils/helpers';
import { FALLBACK_COURSES } from '../data/fallbackCourses';
import CourseCard from '../components/CourseCard';
import Loading from '../components/Loading';

function toArray(raw) {
  return Array.isArray(raw) ? raw : [];
}

function getStaggerStyle(index) {
  return { animationDelay: `${Math.min(index * 60, 360)}ms` };
}

function resolveFallbackCourses(categoryCode) {
  if (!categoryCode) return FALLBACK_COURSES;
  return FALLBACK_COURSES.filter(
    (item) =>
      item.danhMucKhoaHoc?.maDanhMucKhoaHoc?.toLowerCase() ===
      categoryCode.toLowerCase()
  );
}

export default function Courses() {
  const { maDanhMuc } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const urlKeyword = searchParams.get('tuKhoa') || '';

  const [courses, setCourses] = useState([]);
  const [cats, setCats] = useState([]);
  const [term, setTerm] = useState(urlKeyword);
  const [debouncedTerm, setDebouncedTerm] = useState(urlKeyword);
  const [cat, setCat] = useState(maDanhMuc || '');
  const [sortBy, setSortBy] = useState('default');
  const [loading, setLoading] = useState(true);

  // Tải danh sách danh mục
  useEffect(() => {
    let active = true;
    courseApi
      .categories()
      .then((res) => {
        if (active) setCats(toArray(getData(res)));
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, []);

  // Đồng bộ state khi URL param đổi
  useEffect(() => {
    setCat(maDanhMuc || '');
  }, [maDanhMuc]);

  useEffect(() => {
    setTerm(urlKeyword);
    setDebouncedTerm(urlKeyword);
  }, [urlKeyword]);

  // Debounce từ khóa tìm kiếm 350ms để tránh spam API
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedTerm(term);
    }, 350);

    return () => window.clearTimeout(timer);
  }, [term]);

  // Gọi API lấy danh sách khóa học
  useEffect(() => {
    let active = true;
    setLoading(true);

    const trimmedTerm = debouncedTerm.trim();
    const request = cat
      ? courseApi.byCategory(cat)
      : courseApi.list(trimmedTerm ? { tenKhoaHoc: trimmedTerm } : {});

    request
      .then((res) => {
        if (!active) return;
        const list = toArray(getData(res));
        if (list.length > 0 || trimmedTerm) {
          setCourses(list);
        } else {
          setCourses(resolveFallbackCourses(cat));
        }
      })
      .catch(() => {
        if (active) setCourses(resolveFallbackCourses(cat));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [cat, debouncedTerm]);

  // Lọc theo từ khóa (khi đang chọn danh mục) và sắp xếp kết quả
  const filteredAndSorted = useMemo(() => {
    const keyword = term.trim().toLowerCase();
    let result = keyword
      ? courses.filter(
          (c) =>
            (c.tenKhoaHoc || '').toLowerCase().includes(keyword) ||
            (c.maKhoaHoc || '').toLowerCase().includes(keyword)
        )
      : [...courses];

    if (sortBy === 'views') {
      result.sort((a, b) => (Number(b.luotXem) || 0) - (Number(a.luotXem) || 0));
    } else if (sortBy === 'students') {
      result.sort(
        (a, b) => (Number(b.soLuongHocVien) || 0) - (Number(a.soLuongHocVien) || 0)
      );
    } else if (sortBy === 'rating') {
      result.sort((a, b) => (Number(b.danhGia) || 0) - (Number(a.danhGia) || 0));
    }

    return result;
  }, [courses, term, sortBy]);

  const handleTermChange = (e) => {
    const nextTerm = e.target.value;
    setTerm(nextTerm);

    const nextParams = new URLSearchParams(searchParams);
    if (nextTerm.trim()) {
      nextParams.set('tuKhoa', nextTerm);
    } else {
      nextParams.delete('tuKhoa');
    }
    setSearchParams(nextParams, { replace: true });
  };

  const handleClearTerm = () => {
    setTerm('');
    setDebouncedTerm('');
    const nextParams = new URLSearchParams(searchParams);
    nextParams.delete('tuKhoa');
    setSearchParams(nextParams, { replace: true });
  };

  const handleCategoryChange = (e) => {
    const nextCat = e.target.value;
    setCat(nextCat);

    const queryStr = term.trim() ? `?tuKhoa=${encodeURIComponent(term.trim())}` : '';
    const basePath = nextCat ? `/danh-muc/${nextCat}` : '/khoa-hoc';
    navigate(`${basePath}${queryStr}`, { replace: true });
  };

  const handleResetFilters = (e) => {
    e.preventDefault();
    setCat('');
    setTerm('');
    setDebouncedTerm('');
    setSortBy('default');
    navigate('/khoa-hoc', { replace: true });
  };

  const activeCategoryName =
    cats.find((c) => c.maDanhMuc === cat)?.tenDanhMuc || 'Danh mục khóa học';

  return (
    <section className="page-section container">
      <div className="page-title">
        <span className="eyebrow dark">THƯ VIỆN HỌC TẬP</span>
        <h1>{cat ? activeCategoryName : 'Khám phá khóa học'}</h1>
        <p>Tìm kiếm chương trình học phù hợp với mục tiêu phát triển của bạn.</p>
      </div>

      <div className="course-toolbar">
        <div className="search-field">
          <Search size={18} aria-hidden="true" />
          <input
            value={term}
            onChange={handleTermChange}
            placeholder="Tìm tên hoặc mã khóa học..."
            aria-label="Tìm tên khóa học"
          />
          {term && (
            <button
              type="button"
              onClick={handleClearTerm}
              aria-label="Xóa từ khóa tìm kiếm"
              title="Xóa từ khóa"
            >
              <X size={16} aria-hidden="true" />
            </button>
          )}
        </div>

        <div className="filter-field">
          <SlidersHorizontal size={18} aria-hidden="true" />
          <select
            value={cat}
            onChange={handleCategoryChange}
            aria-label="Lọc theo danh mục khóa học"
          >
            <option value="">Tất cả danh mục</option>
            {cats.map((c) => (
              <option key={c.maDanhMuc} value={c.maDanhMuc}>
                {c.tenDanhMuc}
              </option>
            ))}
          </select>
        </div>

        <div className="filter-field">
          <ArrowUpDown size={18} aria-hidden="true" />
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            aria-label="Sắp xếp khóa học"
          >
            <option value="default">Mặc định</option>
            <option value="views">Lượt xem nhiều nhất</option>
            <option value="students">Học viên đông nhất</option>
            <option value="rating">Đánh giá cao nhất</option>
          </select>
        </div>
      </div>

      <div className="result-count">
        Tìm thấy <b>{filteredAndSorted.length}</b> khóa học
      </div>

      {loading ? (
        <Loading />
      ) : (
        <div className="course-grid">
          {filteredAndSorted.map((c, index) => (
            <div key={c.maKhoaHoc} style={getStaggerStyle(index)}>
              <CourseCard course={c} />
            </div>
          ))}
        </div>
      )}

      {!loading && !filteredAndSorted.length && (
        <div className="empty-state">
          Không tìm thấy khóa học phù hợp.{' '}
          <Link to="/khoa-hoc" onClick={handleResetFilters}>
            Xóa bộ lọc
          </Link>
        </div>
      )}
    </section>
  );
}