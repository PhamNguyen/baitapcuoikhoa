import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  PlayCircle,
  ShieldCheck,
  MonitorSmartphone,
  Award,
} from 'lucide-react';
import { courseApi } from '../api/elearning';
import { courseImage, getData } from '../utils/helpers';
import { FALLBACK_COURSES } from '../data/fallbackCourses';
import CourseCard from '../components/CourseCard';
import Loading from '../components/Loading';

const HERO_IMAGE_URL =
  'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=1000&q=85';

const STATS = [
  { value: '100+', label: 'Khóa học chất lượng' },
  { value: '10K+', label: 'Học viên tin tưởng' },
  { value: '95%', label: 'Học viên hài lòng' },
  { value: '24/7', label: 'Học tập linh hoạt' },
];

const BENEFITS = [
  {
    icon: ShieldCheck,
    title: 'Lộ trình bài bản',
    description: 'Nội dung rõ ràng, đi từ nền tảng đến thực hành.',
  },
  {
    icon: MonitorSmartphone,
    title: 'Học mọi thiết bị',
    description: 'Trải nghiệm mượt mà trên máy tính, tablet và điện thoại.',
  },
  {
    icon: Award,
    title: 'Thực hành thực tế',
    description: 'Rèn luyện kỹ năng thông qua kiến thức ứng dụng.',
  },
];

const CATEGORY_SYMBOLS = ['⌘', '◈', '▣', '⌁', '✦', '⌘'];

function toArray(raw) {
  return Array.isArray(raw) ? raw : [];
}

function getCategoryId(cat) {
  return cat?.maDanhMuc || cat?.maDanhMucKhoaHoc || '';
}

function getCategoryName(cat) {
  return cat?.tenDanhMuc || cat?.tenDanhMucKhoaHoc || getCategoryId(cat);
}

function getStaggerStyle(index) {
  return { animationDelay: `${Math.min(index * 60, 360)}ms` };
}

export default function Home() {
  const [courses, setCourses] = useState([]);
  const [cats, setCats] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    Promise.allSettled([courseApi.list(), courseApi.categories()])
      .then(([courseResult, categoryResult]) => {
        if (!active) return;

        if (courseResult.status === 'fulfilled') {
          const apiCourses = toArray(getData(courseResult.value));
          const resolvedCourses = apiCourses.length
            ? apiCourses
            : FALLBACK_COURSES;
          setCourses(resolvedCourses.slice(0, 8));
        } else {
          setCourses(FALLBACK_COURSES.slice(0, 8));
        }

        if (categoryResult.status === 'fulfilled') {
          setCats(toArray(getData(categoryResult.value)));
        }
      })
      .catch(() => {
        if (active) setCourses(FALLBACK_COURSES.slice(0, 8));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const handleScrollToCourses = (e) => {
    const target = document.getElementById('courses');
    if (!target) return;
    e.preventDefault();
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleHeroImageError = (e) => {
    e.currentTarget.onerror = null;
    e.currentTarget.src = courseImage();
  };

  return (
    <>
      <section className="hero">
        <div className="hero-orb orb-one" aria-hidden="true" />
        <div className="hero-orb orb-two" aria-hidden="true" />

        <div className="container hero-grid">
          <div className="hero-copy">
            <span className="eyebrow">
              <span aria-hidden="true" /> HỌC TẬP KHÔNG GIỚI HẠN
            </span>
            <h1>
              Làm chủ kỹ năng.
              <br />
              <em>Kiến tạo tương lai.</em>
            </h1>
            <p>
              Khám phá hàng trăm khóa học công nghệ thực tiễn, học cùng chuyên
              gia và sẵn sàng bứt phá sự nghiệp của bạn.
            </p>

            <div className="hero-buttons">
              <Link to="/khoa-hoc" className="btn btn-primary btn-lg">
                Khám phá khóa học <ArrowRight size={18} aria-hidden="true" />
              </Link>
              <a
                href="#courses"
                onClick={handleScrollToCourses}
                className="btn btn-light btn-lg"
              >
                <PlayCircle size={18} aria-hidden="true" /> Xem khóa học
              </a>
            </div>

            <div className="hero-trust">
              <div className="trust-avatars" aria-hidden="true">
                <b>H</b>
                <b>M</b>
                <b>A</b>
                <b>+</b>
              </div>
              <span>
                <strong>10.000+</strong> học viên đang học tập
              </span>
            </div>
          </div>

          <div className="hero-visual">
            <div className="hero-image-frame">
              <img
                src={HERO_IMAGE_URL}
                alt="Học viên học tập"
                onError={handleHeroImageError}
              />

              <div className="floating-card float-course">
                <span className="float-icon">
                  <Award aria-hidden="true" />
                </span>
                <div>
                  <b>Học tập thực chiến</b>
                  <small>Kiến thức áp dụng ngay</small>
                </div>
              </div>

              <div className="floating-card float-live">
                <span className="live-dot" aria-hidden="true" />
                <div>
                  <b>Learning online</b>
                  <small>Học mọi lúc, mọi nơi</small>
                </div>
              </div>
            </div>

            <div className="hero-stamp" aria-hidden="true">
              LEARN
              <br />
              GROW
              <br />
              LEAD
            </div>
          </div>
        </div>
      </section>

      <section className="stats-strip">
        <div className="container stats-grid">
          {STATS.map(({ value, label }) => (
            <div key={label}>
              <b>{value}</b>
              <span>{label}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="section container">
        <div className="section-heading">
          <div>
            <span className="eyebrow dark">LĨNH VỰC ĐÀO TẠO</span>
            <h2>
              Chọn lĩnh vực bạn <em>quan tâm</em>
            </h2>
            <p>Khởi đầu hành trình mới với chủ đề phù hợp cùng bạn.</p>
          </div>

          <Link className="text-link" to="/khoa-hoc">
            Tất cả khóa học <ArrowRight size={17} aria-hidden="true" />
          </Link>
        </div>

        <div className="category-grid">
          {cats.map((c, i) => {
            const catId = getCategoryId(c);
            const catName = getCategoryName(c);
            return (
              <Link
                className="category-card"
                to={`/danh-muc/${catId}`}
                key={catId || i}
                style={getStaggerStyle(i)}
              >
                <span
                  className={`category-icon color-${i % 5}`}
                  aria-hidden="true"
                >
                  {CATEGORY_SYMBOLS[i % CATEGORY_SYMBOLS.length]}
                </span>
                <b>{catName}</b>
                <small>
                  Khám phá khóa học <ArrowRight size={14} aria-hidden="true" />
                </small>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="section courses-section" id="courses">
        <div className="container">
          <div className="section-heading">
            <div>
              <span className="eyebrow dark">HỌC ĐỂ DẪN ĐẦU</span>
              <h2>
                Khóa học <em>nổi bật</em>
              </h2>
              <p>Những khóa học mới nhất được chọn lọc dành cho bạn.</p>
            </div>

            <Link className="text-link" to="/khoa-hoc">
              Xem tất cả <ArrowRight size={17} aria-hidden="true" />
            </Link>
          </div>

          {loading ? (
            <Loading />
          ) : (
            <div className="course-grid">
              {courses.map((c, index) => (
                <div key={c.maKhoaHoc} style={getStaggerStyle(index)}>
                  <CourseCard course={c} />
                </div>
              ))}
            </div>
          )}

          {!loading && !courses.length && (
            <div className="empty-state">
              Chưa tải được danh sách khóa học. Vui lòng kiểm tra cấu hình API
              và thử tải lại.
            </div>
          )}
        </div>
      </section>

      <section className="benefits-section">
        <div className="container benefits-grid">
          <div>
            <span className="eyebrow">TẠI SAO CHỌN CYBERSOFT</span>
            <h2>
              Học đúng cách.
              <br />
              <em>Tiến xa hơn.</em>
            </h2>
            <p>
              Chương trình học gắn liền thực tế, nội dung được xây dựng để giúp
              bạn phát triển năng lực từng ngày.
            </p>
            <Link to="/khoa-hoc" className="btn btn-white">
              Bắt đầu học ngay <ArrowRight size={17} aria-hidden="true" />
            </Link>
          </div>

          <div className="benefit-list">
            {BENEFITS.map(({ icon: Icon, title, description }) => (
              <div key={title}>
                <Icon aria-hidden="true" />
                <b>{title}</b>
                <p>{description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}