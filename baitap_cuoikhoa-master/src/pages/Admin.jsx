import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  BookOpen,
  Users,
  UserPlus,
  ArrowUpRight,
  Search,
  Plus,
  Edit2,
  Trash2,
  RefreshCw,
  X,
  CheckCircle2,
} from 'lucide-react';
import { courseApi, userApi } from '../api/elearning';
import { getData, courseImage } from '../utils/helpers';
import Loading from '../components/Loading';
import { useAuth } from '../context/AuthContext';

const DEFAULT_GROUP = import.meta.env.VITE_MA_NHOM || 'GP01';

function toArray(raw) {
  return Array.isArray(raw) ? raw : [];
}

function getCourseCode(item) {
  return item?.maKhoaHoc || item?.MaKhoaHoc || '';
}

function getCourseName(item) {
  return item?.tenKhoaHoc || item?.TenKhoaHoc || getCourseCode(item);
}

function getUserAccount(item) {
  return item?.taiKhoan || item?.account || item?.maTaiKhoan || '';
}

function getCategoryId(cat) {
  return cat?.maDanhMuc || cat?.maDanhMucKhoaHoc || '';
}

function getCategoryName(cat) {
  return cat?.tenDanhMuc || cat?.tenDanhMucKhoaHoc || getCategoryId(cat);
}

function getRoleLabel(roleCode) {
  if (roleCode === 'GV') return 'Giáo vụ';
  if (roleCode === 'HV') return 'Học viên';
  return roleCode || '—';
}

export function Dashboard() {
  const [courses, setCourses] = useState([]);
  const [users, setUsers] = useState([]);

  useEffect(() => {
    let active = true;

    Promise.allSettled([courseApi.list(), userApi.list()]).then(([cRes, uRes]) => {
      if (!active) return;
      if (cRes.status === 'fulfilled') setCourses(toArray(getData(cRes.value)));
      if (uRes.status === 'fulfilled') setUsers(toArray(getData(uRes.value)));
    });

    return () => {
      active = false;
    };
  }, []);

  const studentCount = users.filter((u) => u.maLoaiNguoiDung === 'HV').length;

  return (
    <>
      <div className="admin-page-heading">
        <div>
          <span className="eyebrow dark">OVERVIEW</span>
          <h1>Dashboard</h1>
          <p>Tổng quan hoạt động hệ thống E-Learning.</p>
        </div>
      </div>

      <div className="admin-stat-grid">
        <div className="admin-stat">
          <span className="stat-icon purple">
            <BookOpen aria-hidden="true" />
          </span>
          <small>Tổng khóa học</small>
          <b>{courses.length}</b>
          <span className="stat-foot">Dữ liệu từ hệ thống</span>
        </div>

        <div className="admin-stat">
          <span className="stat-icon blue">
            <Users aria-hidden="true" />
          </span>
          <small>Tổng người dùng</small>
          <b>{users.length}</b>
          <span className="stat-foot">Dữ liệu từ hệ thống</span>
        </div>

        <div className="admin-stat">
          <span className="stat-icon orange">
            <UserPlus aria-hidden="true" />
          </span>
          <small>Học viên</small>
          <b>{studentCount}</b>
          <span className="stat-foot">Tài khoản học viên</span>
        </div>
      </div>

      <div className="admin-panel">
        <div className="panel-heading">
          <div>
            <h2>Khóa học mới nhất</h2>
            <p>Danh sách khóa học hiện có</p>
          </div>
          <Link className="text-link" to="/admin/khoa-hoc">
            Quản lý khóa học <ArrowUpRight aria-hidden="true" />
          </Link>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Khóa học</th>
                <th>Mã khóa học</th>
                <th>Lượt xem</th>
                <th>Học viên</th>
              </tr>
            </thead>
            <tbody>
              {courses.slice(0, 6).map((c) => (
                <tr key={c.maKhoaHoc}>
                  <td>
                    <div className="table-course">
                      <img src={courseImage(c.hinhAnh)} alt={c.tenKhoaHoc || ''} />
                      <b>{c.tenKhoaHoc}</b>
                    </div>
                  </td>
                  <td>{c.maKhoaHoc}</td>
                  <td>{c.luotXem || 0}</td>
                  <td>{c.soLuongHocVien || 0}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}

export function CourseManager() {
  const [items, setItems] = useState([]);
  const [term, setTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState('');
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await courseApi.list();
      setItems(toArray(getData(res)));
    } catch (e) {
      setError(e.message || 'Không thể tải danh sách khóa học.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleRemove = async (courseId) => {
    if (!window.confirm('Bạn có chắc muốn xóa khóa học này?')) return;
    setBusyId(courseId);
    setError('');
    try {
      await courseApi.remove(courseId);
      await load();
    } catch (e) {
      setError(e.message || 'Xóa khóa học thất bại.');
    } finally {
      setBusyId('');
    }
  };

  const keyword = term.trim().toLowerCase();
  const filtered = keyword
    ? items.filter(
        (x) =>
          (x.tenKhoaHoc || '').toLowerCase().includes(keyword) ||
          (x.maKhoaHoc || '').toLowerCase().includes(keyword)
      )
    : items;

  return (
    <>
      <div className="admin-page-heading">
        <div>
          <span className="eyebrow dark">COURSE MANAGEMENT</span>
          <h1>Quản lý khóa học</h1>
          <p>Thêm, cập nhật và quản lý các khóa học trên hệ thống.</p>
        </div>
        <Link className="btn btn-primary" to="/admin/khoa-hoc/them">
          <Plus aria-hidden="true" /> Thêm khóa học
        </Link>
      </div>

      <div className="admin-panel">
        <div className="panel-toolbar">
          <div className="search-field">
            <Search aria-hidden="true" />
            <input
              value={term}
              onChange={(e) => setTerm(e.target.value)}
              placeholder="Tìm mã hoặc tên khóa học..."
            />
          </div>
          <button
            type="button"
            className="btn btn-outline"
            disabled={loading || Boolean(busyId)}
            onClick={load}
          >
            <RefreshCw aria-hidden="true" /> Làm mới
          </button>
        </div>

        {error && <div className="error-message">{error}</div>}

        {loading ? (
          <Loading />
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Khóa học</th>
                  <th>Mã khóa học</th>
                  <th>Danh mục</th>
                  <th>Lượt xem</th>
                  <th>Học viên</th>
                  <th>Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((c) => (
                  <tr key={c.maKhoaHoc}>
                    <td>
                      <div className="table-course">
                        <img src={courseImage(c.hinhAnh)} alt={c.tenKhoaHoc || ''} />
                        <b>{c.tenKhoaHoc}</b>
                      </div>
                    </td>
                    <td>{c.maKhoaHoc}</td>
                    <td>{c.danhMucKhoaHoc?.tenDanhMucKhoaHoc || '—'}</td>
                    <td>{c.luotXem || 0}</td>
                    <td>{c.soLuongHocVien || 0}</td>
                    <td>
                      <div className="table-actions">
                        <Link to={`/admin/khoa-hoc/sua/${c.maKhoaHoc}`} title="Sửa">
                          <Edit2 aria-hidden="true" />
                        </Link>
                        <button
                          type="button"
                          disabled={busyId === c.maKhoaHoc}
                          onClick={() => handleRemove(c.maKhoaHoc)}
                          title="Xóa"
                        >
                          <Trash2 aria-hidden="true" />
                        </button>
                        <Link
                          to={`/admin/khoa-hoc/${c.maKhoaHoc}/ghi-danh`}
                          title="Ghi danh"
                        >
                          <Users aria-hidden="true" />
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!filtered.length && (
              <div className="empty-state">Không có khóa học phù hợp.</div>
            )}
          </div>
        )}
      </div>
    </>
  );
}

export function UserManager() {
  const [items, setItems] = useState([]);
  const [term, setTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [busyAccount, setBusyAccount] = useState('');
  const [error, setError] = useState('');

  const load = useCallback(async (searchKeyword = '') => {
    setLoading(true);
    setError('');
    try {
      const trimmed = searchKeyword.trim();
      const res = trimmed ? await userApi.search(trimmed) : await userApi.list();
      setItems(toArray(getData(res)));
    } catch (e) {
      setError(e.message || 'Không thể tải danh sách người dùng.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    load(term);
  };

  const handleRefresh = () => {
    setTerm('');
    load('');
  };

  const handleRemove = async (account) => {
    if (!window.confirm(`Xóa người dùng ${account}?`)) return;
    setBusyAccount(account);
    setError('');
    try {
      await userApi.remove(account);
      await load(term);
    } catch (e) {
      setError(e.message || 'Xóa người dùng thất bại.');
    } finally {
      setBusyAccount('');
    }
  };

  return (
    <>
      <div className="admin-page-heading">
        <div>
          <span className="eyebrow dark">USER MANAGEMENT</span>
          <h1>Quản lý người dùng</h1>
          <p>Quản lý tài khoản học viên và giáo vụ.</p>
        </div>
        <Link className="btn btn-primary" to="/admin/nguoi-dung/them">
          <Plus aria-hidden="true" /> Thêm người dùng
        </Link>
      </div>

      <div className="admin-panel">
        <div className="panel-toolbar">
          <form className="search-field" onSubmit={handleSearchSubmit}>
            <Search aria-hidden="true" />
            <input
              value={term}
              onChange={(e) => setTerm(e.target.value)}
              placeholder="Tìm tài khoản hoặc họ tên..."
            />
          </form>
          <button
            type="button"
            className="btn btn-outline"
            disabled={loading || Boolean(busyAccount)}
            onClick={handleRefresh}
          >
            <RefreshCw aria-hidden="true" /> Làm mới
          </button>
        </div>

        {error && <div className="error-message">{error}</div>}

        {loading ? (
          <Loading />
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Tài khoản</th>
                  <th>Họ tên</th>
                  <th>Email</th>
                  <th>Số điện thoại</th>
                  <th>Loại</th>
                  <th>Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {items.map((u) => (
                  <tr key={u.taiKhoan}>
                    <td>
                      <b>{u.taiKhoan}</b>
                    </td>
                    <td>{u.hoTen}</td>
                    <td>{u.email}</td>
                    <td>{u.soDT || u.soDt || '—'}</td>
                    <td>
                      <span className="role-pill">
                        {getRoleLabel(u.maLoaiNguoiDung)}
                      </span>
                    </td>
                    <td>
                      <div className="table-actions">
                        <Link to={`/admin/nguoi-dung/sua/${u.taiKhoan}`} title="Sửa">
                          <Edit2 aria-hidden="true" />
                        </Link>
                        <Link
                          to={`/admin/nguoi-dung/${u.taiKhoan}/ghi-danh`}
                          title="Quản lý ghi danh"
                        >
                          <Users aria-hidden="true" />
                        </Link>
                        <button
                          type="button"
                          disabled={busyAccount === u.taiKhoan}
                          onClick={() => handleRemove(u.taiKhoan)}
                          title="Xóa"
                        >
                          <Trash2 aria-hidden="true" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!items.length && (
              <div className="empty-state">Không tìm thấy người dùng.</div>
            )}
          </div>
        )}
      </div>
    </>
  );
}

export function CourseForm() {
  const { id } = useParams();
  const { user } = useAuth();

  const [data, setData] = useState({
    maKhoaHoc: '',
    biDanh: '',
    tenKhoaHoc: '',
    moTa: '',
    luotXem: 0,
    danhGia: 5,
    ngayTao: new Date().toLocaleDateString('en-GB'),
    maNhom: DEFAULT_GROUP,
    maDanhMucKhoaHoc: '',
    taiKhoanNguoiTao: user?.taiKhoan || '',
    hinhAnh: '',
  });
  const [cats, setCats] = useState([]);
  const [file, setFile] = useState(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    let active = true;

    courseApi
      .categories()
      .then((r) => {
        if (active) setCats(toArray(getData(r)));
      })
      .catch(() => {});

    if (id) {
      courseApi
        .detail(id)
        .then((r) => {
          if (!active) return;
          const c = getData(r);
          if (!c) return;
          setData((prev) => ({
            ...prev,
            ...c,
            maNhom: c.maNhom || prev.maNhom || DEFAULT_GROUP,
            maDanhMucKhoaHoc:
              c.maDanhMucKhoaHoc || c.danhMucKhoaHoc?.maDanhMucKhoaHoc || '',
            taiKhoanNguoiTao:
              c.nguoiTao?.taiKhoan || c.taiKhoanNguoiTao || prev.taiKhoanNguoiTao || '',
          }));
        })
        .catch((e) => {
          if (active) setMessage(e.message || 'Không thể tải thông tin khóa học.');
        });
    }

    return () => {
      active = false;
    };
  }, [id]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setMessage('');

    try {
      const imageName =
        file?.name ||
        (typeof data.hinhAnh === 'string'
          ? data.hinhAnh.split('/').pop().split('?')[0]
          : '');

      const payload = {
        ...data,
        biDanh:
          data.biDanh ||
          (data.tenKhoaHoc || '')
            .toLowerCase()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-|-$/g, ''),
        maNhom: data.maNhom || DEFAULT_GROUP,
        hinhAnh: imageName,
        luotXem: Number(data.luotXem) || 0,
        danhGia: Number(data.danhGia) || 0,
      };

      if (id) {
        await courseApi.update(payload);
      } else {
        await courseApi.add(payload);
      }

      if (file) {
        const fd = new FormData();
        fd.append('file', file);
        fd.append('tenKhoaHoc', data.tenKhoaHoc);
        await courseApi.upload(fd);
        setData((prev) => ({ ...prev, hinhAnh: file.name }));
        setFile(null);
      }

      setMessage(
        id ? 'Đã cập nhật khóa học thành công.' : 'Đã thêm khóa học thành công.'
      );
    } catch (e) {
      setMessage(e.message || 'Lưu khóa học thất bại.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <div className="admin-page-heading">
        <div>
          <span className="eyebrow dark">COURSE FORM</span>
          <h1>{id ? 'Cập nhật khóa học' : 'Thêm khóa học'}</h1>
          <p>{id ? 'Chỉnh sửa thông tin khóa học.' : 'Nhập thông tin khóa học mới.'}</p>
        </div>
        <Link className="btn btn-outline" to="/admin/khoa-hoc">
          Quay lại
        </Link>
      </div>

      <div className="admin-panel form-panel">
        <form className="admin-form" onSubmit={handleSubmit}>
          <div className="form-grid">
            <label>
              Mã khóa học
              <input
                required
                disabled={Boolean(id)}
                name="maKhoaHoc"
                value={data.maKhoaHoc}
                onChange={handleChange}
              />
            </label>

            <label>
              Tên khóa học
              <input
                required
                name="tenKhoaHoc"
                value={data.tenKhoaHoc}
                onChange={handleChange}
              />
            </label>

            <label>
              Danh mục khóa học
              <select
                required
                name="maDanhMucKhoaHoc"
                value={data.maDanhMucKhoaHoc}
                onChange={handleChange}
              >
                <option value="">Chọn danh mục</option>
                {cats.map((c, idx) => {
                  const catId = getCategoryId(c) || String(idx);
                  return (
                    <option value={getCategoryId(c)} key={catId}>
                      {getCategoryName(c)}
                    </option>
                  );
                })}
              </select>
            </label>

            <label>
              Người tạo (tài khoản)
              <input
                name="taiKhoanNguoiTao"
                value={data.taiKhoanNguoiTao}
                onChange={handleChange}
              />
            </label>

            <label>
              Ngày tạo (dd/MM/yyyy)
              <input
                required
                name="ngayTao"
                value={data.ngayTao || ''}
                onChange={handleChange}
                placeholder="dd/MM/yyyy"
              />
            </label>

            <label>
              Lượt xem
              <input
                type="number"
                min="0"
                name="luotXem"
                value={data.luotXem}
                onChange={handleChange}
              />
            </label>

            <label>
              Đánh giá
              <input
                type="number"
                min="1"
                max="5"
                name="danhGia"
                value={data.danhGia}
                onChange={handleChange}
              />
            </label>

            <label className="span-2">
              Mô tả
              <textarea
                required
                rows="5"
                name="moTa"
                value={data.moTa}
                onChange={handleChange}
              />
            </label>

            <label className="span-2">
              Hình ảnh khóa học
              <input
                type="file"
                accept=".jpg,.jpeg,.png,image/jpeg,image/png"
                required={!id && !data.hinhAnh}
                onChange={(e) => setFile(e.target.files?.[0] || null)}
              />
              <small>
                Chọn file JPG hoặc PNG. Tên ảnh sẽ được lấy trực tiếp từ file đã chọn.
              </small>
            </label>
          </div>

          {message && <div className="form-message">{message}</div>}

          <button type="submit" className="btn btn-primary" disabled={busy}>
            {busy ? 'Đang lưu...' : id ? 'Cập nhật khóa học' : 'Lưu khóa học'}
          </button>
        </form>
      </div>
    </>
  );
}

const USER_FIELDS = [
  ['taiKhoan', 'Tài khoản'],
  ['matKhau', 'Mật khẩu'],
  ['hoTen', 'Họ tên'],
  ['email', 'Email'],
  ['soDT', 'Số điện thoại'],
];

export function UserForm() {
  const { id } = useParams();

  const [data, setData] = useState({
    taiKhoan: '',
    matKhau: '',
    email: '',
    soDT: '',
    maNhom: DEFAULT_GROUP,
    maLoaiNguoiDung: 'HV',
    hoTen: '',
  });
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!id) return;
    let active = true;

    userApi
      .search(id)
      .then((r) => {
        if (!active) return;
        const found = getData(r);
        const u = Array.isArray(found)
          ? found.find((x) => x.taiKhoan === id) || found[0]
          : found;
        if (u) {
          setData((current) => ({
            ...current,
            ...u,
            soDT: u.soDT || u.soDt || current.soDT,
            maNhom: u.maNhom || current.maNhom || DEFAULT_GROUP,
          }));
        }
      })
      .catch((e) => {
        if (active) setMessage(e.message || 'Không thể tải thông tin người dùng.');
      });

    return () => {
      active = false;
    };
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setMessage('');

    try {
      const payload = { ...data, maNhom: data.maNhom || DEFAULT_GROUP };
      if (id) {
        await userApi.update(payload);
        setMessage('Đã cập nhật người dùng thành công.');
      } else {
        await userApi.add(payload);
        setMessage('Đã thêm người dùng thành công.');
      }
    } catch (e) {
      setMessage(e.message || 'Lưu người dùng thất bại.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <div className="admin-page-heading">
        <div>
          <span className="eyebrow dark">USER FORM</span>
          <h1>{id ? 'Cập nhật người dùng' : 'Thêm người dùng'}</h1>
          <p>
            {id
              ? 'Chỉnh sửa thông tin tài khoản.'
              : 'Tạo tài khoản học viên hoặc giáo vụ.'}
          </p>
        </div>
        <Link className="btn btn-outline" to="/admin/nguoi-dung">
          Quay lại
        </Link>
      </div>

      <div className="admin-panel form-panel">
        <form className="admin-form" onSubmit={handleSubmit}>
          <div className="form-grid">
            {USER_FIELDS.map(([key, label]) => (
              <label key={key}>
                {label}
                <input
                  required
                  disabled={key === 'taiKhoan' && Boolean(id)}
                  name={key}
                  type={key === 'matKhau' ? 'password' : 'text'}
                  value={data[key] || ''}
                  onChange={(e) =>
                    setData((prev) => ({ ...prev, [key]: e.target.value }))
                  }
                />
              </label>
            ))}

            <label>
              Loại người dùng
              <select
                value={data.maLoaiNguoiDung}
                onChange={(e) =>
                  setData((prev) => ({
                    ...prev,
                    maLoaiNguoiDung: e.target.value,
                  }))
                }
              >
                <option value="HV">Học viên</option>
                <option value="GV">Giáo vụ</option>
              </select>
            </label>
          </div>

          {message && <div className="form-message">{message}</div>}

          <button type="submit" className="btn btn-primary" disabled={busy}>
            {busy
              ? 'Đang lưu...'
              : id
                ? 'Cập nhật người dùng'
                : 'Thêm người dùng'}
          </button>
        </form>
      </div>
    </>
  );
}

function EnrollmentBoard({
  title,
  subtitle,
  backTo,
  selectLabel,
  selectPlaceholder,
  filterPlaceholder = 'Lọc nhanh...',
  actionButtonLabel,
  pendingTitle,
  approvedTitle,
  emptyPendingText,
  emptyApprovedText,
  available,
  pending,
  approved,
  loading,
  busy,
  message,
  getItemKey,
  renderOptionLabel,
  renderRowCells,
  onAction,
}) {
  const [selected, setSelected] = useState('');
  const [filterText, setFilterText] = useState('');

  const normalizedFilter = filterText.trim().toLowerCase();
  const filteredAvailable = normalizedFilter
    ? available.filter((item) => {
        const keyText = String(getItemKey(item) || '').toLowerCase();
        const labelText = String(renderOptionLabel(item) || '').toLowerCase();
        return keyText.includes(normalizedFilter) || labelText.includes(normalizedFilter);
      })
    : available;

  const triggerAction = async (targetKey, type) => {
    if (!targetKey) return;
    await onAction(targetKey, type);
    if (type === 'enroll') {
      setSelected('');
      setFilterText('');
    }
  };

  return (
    <>
      <div className="admin-page-heading">
        <div>
          <span className="eyebrow dark">ENROLLMENT MANAGEMENT</span>
          <h1>{title}</h1>
          {subtitle && <p>{subtitle}</p>}
        </div>
        <Link className="btn btn-outline" to={backTo}>
          Quay lại
        </Link>
      </div>

      {message && <div className="form-message">{message}</div>}

      {loading ? (
        <Loading />
      ) : (
        <>
          <div className="admin-panel">
            <div className="panel-heading">
              <div>
                <h2>
                  {selectLabel} ({available.length})
                </h2>
                <p>Chọn đối tượng chưa ghi danh để thêm vào hệ thống.</p>
              </div>
            </div>
            <div className="panel-toolbar">
              <div className="search-field">
                <Search aria-hidden="true" />
                <input
                  value={filterText}
                  onChange={(e) => {
                    setFilterText(e.target.value);
                    setSelected('');
                  }}
                  placeholder={filterPlaceholder}
                />
              </div>
              <select
                className="filter-field"
                value={selected}
                onChange={(e) => setSelected(e.target.value)}
              >
                <option value="">{selectPlaceholder}</option>
                {filteredAvailable.map((item, idx) => {
                  const key = getItemKey(item) || String(idx);
                  return (
                    <option key={key} value={getItemKey(item)}>
                      {renderOptionLabel(item)}
                    </option>
                  );
                })}
              </select>
              <button
                type="button"
                className="btn btn-primary"
                disabled={!selected || busy}
                onClick={() => triggerAction(selected, 'enroll')}
              >
                {actionButtonLabel}
              </button>
            </div>
          </div>

          <div className="admin-panel">
            <div className="panel-heading">
              <div>
                <h2>
                  {pendingTitle} ({pending.length})
                </h2>
              </div>
            </div>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    {renderRowCells(null, 'headers')}
                    <th>Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  {pending.map((item, idx) => {
                    const key = getItemKey(item) || String(idx);
                    return (
                      <tr key={key}>
                        {renderRowCells(item, 'row')}
                        <td>
                          <div className="table-actions">
                            <button
                              type="button"
                              title="Xác thực"
                              disabled={busy}
                              onClick={() => triggerAction(getItemKey(item), 'approve')}
                            >
                              <CheckCircle2 aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              title="Hủy"
                              disabled={busy}
                              onClick={() => triggerAction(getItemKey(item), 'cancel')}
                            >
                              <X aria-hidden="true" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              {!pending.length && (
                <div className="empty-state">{emptyPendingText}</div>
              )}
            </div>
          </div>

          <div className="admin-panel">
            <div className="panel-heading">
              <div>
                <h2>
                  {approvedTitle} ({approved.length})
                </h2>
              </div>
            </div>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    {renderRowCells(null, 'headers')}
                    <th>Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  {approved.map((item, idx) => {
                    const key = getItemKey(item) || String(idx);
                    return (
                      <tr key={key}>
                        {renderRowCells(item, 'row')}
                        <td>
                          <button
                            type="button"
                            className="btn btn-outline"
                            disabled={busy}
                            onClick={() => triggerAction(getItemKey(item), 'cancel')}
                          >
                            Hủy ghi danh
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              {!approved.length && (
                <div className="empty-state">{emptyApprovedText}</div>
              )}
            </div>
          </div>
        </>
      )}
    </>
  );
}

export function UserEnrollment() {
  const { id } = useParams();

  const [available, setAvailable] = useState([]);
  const [pending, setPending] = useState([]);
  const [approved, setApproved] = useState([]);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [a, b, c] = await Promise.all([
        userApi.coursesNotEnrolled(id),
        userApi.pendingCourses(id),
        userApi.approvedCourses(id),
      ]);
      setAvailable(toArray(getData(a)));
      setPending(toArray(getData(b)));
      setApproved(toArray(getData(c)));
    } catch (e) {
      setMessage(e.message || 'Không thể tải dữ liệu ghi danh.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  const handleAction = async (code, action) => {
    setBusy(true);
    setMessage('');
    try {
      if (action === 'cancel') {
        await courseApi.cancel({ maKhoaHoc: code, taiKhoan: id });
        setMessage('Đã hủy ghi danh khóa học.');
      } else {
        await courseApi.enroll({ maKhoaHoc: code, taiKhoan: id });
        setMessage(
          action === 'approve'
            ? 'Đã xác thực ghi danh khóa học thành công.'
            : 'Đã ghi danh khóa học thành công.'
        );
      }
      await load();
    } catch (e) {
      setMessage(e.message || 'Thao tác ghi danh thất bại.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <EnrollmentBoard
      title="Quản lý ghi danh học viên"
      subtitle={`Tài khoản: ${id}`}
      backTo="/admin/nguoi-dung"
      selectLabel="Khóa học chưa ghi danh"
      selectPlaceholder="Chọn khóa học"
      filterPlaceholder="Tìm mã hoặc tên khóa học..."
      actionButtonLabel="Ghi danh khóa học"
      pendingTitle="Khóa học chờ xác thực"
      approvedTitle="Khóa học đã ghi danh"
      emptyPendingText="Không có khóa học chờ xác thực."
      emptyApprovedText="Học viên chưa có khóa học đã xác nhận."
      available={available}
      pending={pending}
      approved={approved}
      loading={loading}
      busy={busy}
      message={message}
      getItemKey={getCourseCode}
      renderOptionLabel={getCourseName}
      renderRowCells={(item, mode) =>
        mode === 'headers' ? (
          <>
            <th>Mã khóa học</th>
            <th>Tên khóa học</th>
          </>
        ) : (
          <>
            <td>{getCourseCode(item)}</td>
            <td>{getCourseName(item)}</td>
          </>
        )
      }
      onAction={handleAction}
    />
  );
}

export function CourseEnrollment() {
  const { id } = useParams();

  const [course, setCourse] = useState(null);
  const [available, setAvailable] = useState([]);
  const [pending, setPending] = useState([]);
  const [approved, setApproved] = useState([]);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [dRes, aRes, pRes, eRes] = await Promise.allSettled([
        courseApi.detail(id),
        userApi.usersNotEnrolled(id),
        userApi.pendingStudents(id),
        userApi.enrolledStudents(id),
      ]);

      if (dRes.status === 'fulfilled') setCourse(getData(dRes.value));
      if (aRes.status === 'fulfilled') setAvailable(toArray(getData(aRes.value)));
      if (pRes.status === 'fulfilled') setPending(toArray(getData(pRes.value)));
      if (eRes.status === 'fulfilled') setApproved(toArray(getData(eRes.value)));
    } catch (e) {
      setMessage(e.message || 'Không thể tải dữ liệu ghi danh khóa học.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  const handleAction = async (account, kind) => {
    setBusy(true);
    setMessage('');
    try {
      if (kind === 'cancel') {
        await courseApi.cancel({ maKhoaHoc: id, taiKhoan: account });
        setMessage('Đã hủy ghi danh học viên.');
      } else {
        await courseApi.enroll({ maKhoaHoc: id, taiKhoan: account });
        setMessage(
          kind === 'approve'
            ? 'Đã xác thực ghi danh học viên thành công.'
            : 'Đã ghi danh học viên thành công.'
        );
      }
      await load();
    } catch (e) {
      setMessage(e.message || 'Thao tác ghi danh thất bại.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <EnrollmentBoard
      title="Quản lý ghi danh khóa học"
      subtitle={
        course?.tenKhoaHoc ? `${course.tenKhoaHoc} (${id})` : `Mã khóa học: ${id}`
      }
      backTo="/admin/khoa-hoc"
      selectLabel="Học viên chưa ghi danh"
      selectPlaceholder="Chọn học viên"
      filterPlaceholder="Tìm tài khoản hoặc họ tên học viên..."
      actionButtonLabel="Ghi danh học viên"
      pendingTitle="Học viên chờ xác thực"
      approvedTitle="Học viên đã ghi danh"
      emptyPendingText="Không có học viên chờ xác thực."
      emptyApprovedText="Chưa có học viên nào được ghi danh."
      available={available}
      pending={pending}
      approved={approved}
      loading={loading}
      busy={busy}
      message={message}
      getItemKey={getUserAccount}
      renderOptionLabel={(item) =>
        item?.hoTen ? `${item.hoTen} (${getUserAccount(item)})` : getUserAccount(item)
      }
      renderRowCells={(item, mode) =>
        mode === 'headers' ? (
          <>
            <th>Tài khoản</th>
            <th>Họ tên</th>
          </>
        ) : (
          <>
            <td>{getUserAccount(item)}</td>
            <td>{item?.hoTen || '—'}</td>
          </>
        )
      }
      onAction={handleAction}
    />
  );
}