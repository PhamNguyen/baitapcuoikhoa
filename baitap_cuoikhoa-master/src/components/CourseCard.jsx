import { Link } from 'react-router-dom';
import { Eye, Users, ArrowUpRight } from 'lucide-react';
import { courseImage } from '../utils/helpers';

export default function CourseCard({ course }) {
  if (!course) return null;

  const {
    maKhoaHoc,
    tenKhoaHoc = 'Khóa học lập trình',
    hinhAnh,
    moTa,
    luotXem = 0,
    soLuongHocVien = 0,
    danhMucKhoaHoc,
    nguoiTao,
  } = course;

  const detailUrl = `/chi-tiet/${maKhoaHoc}`;
  const categoryName = danhMucKhoaHoc?.tenDanhMucKhoaHoc || 'Khóa học';
  const instructorName = nguoiTao?.hoTen || 'CyberSoft Academy';
  const description = moTa?.trim() || 'Khám phá kiến thức và nâng cao kỹ năng cùng CyberSoft.';

  const handleImageError = (e) => {
    e.currentTarget.onerror = null; // Tránh vòng lặp vô hạn nếu ảnh mặc định cũng lỗi
    e.currentTarget.src = courseImage();
  };

  return (
    <article className="course-card">
      <Link to={detailUrl} className="course-thumb">
        <img
          src={courseImage(hinhAnh)}
          alt={tenKhoaHoc}
          loading="lazy"
          onError={handleImageError}
        />
        <span className="course-tag">{categoryName}</span>
      </Link>

      <div className="course-info">
        <div className="course-meta">
          <span>
            <Eye size={15} /> {luotXem} lượt xem
          </span>
          <span>
            <Users size={15} /> {soLuongHocVien} học viên
          </span>
        </div>

        <h3>
          <Link to={detailUrl}>{tenKhoaHoc}</Link>
        </h3>

        <p>{description}</p>

        <div className="course-bottom">
          <span className="instructor">{instructorName}</span>
          <Link
            to={detailUrl}
            className="round-link"
            aria-label={`Xem chi tiết ${tenKhoaHoc}`}
          >
            <ArrowUpRight size={18} />
          </Link>
        </div>
      </div>
    </article>
  );
}