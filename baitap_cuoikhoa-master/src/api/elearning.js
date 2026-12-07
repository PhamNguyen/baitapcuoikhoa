import { api, group } from './client';

const withParams = (params = {}) => ({ params });
const withGroupBody = (data = {}) => ({ maNhom: group, ...data });

export const courseApi = {
  // Danh sách & tra cứu
  list: (params = {}) =>
    api.get('/QuanLyKhoaHoc/LayDanhSachKhoaHoc', withParams({ MaNhom: group, ...params })),
  paged: (params = {}) =>
    api.get('/QuanLyKhoaHoc/LayDanhSachKhoaHoc_PhanTrang', withParams({ MaNhom: group, ...params })),
  categories: () =>
    api.get('/QuanLyKhoaHoc/LayDanhMucKhoaHoc'),
  byCategory: (maDanhMuc) =>
    api.get('/QuanLyKhoaHoc/LayKhoaHocTheoDanhMuc', withParams({ maDanhMuc, MaNhom: group })),
  detail: (maKhoaHoc) =>
    api.get('/QuanLyKhoaHoc/LayThongTinKhoaHoc', withParams({ maKhoaHoc })),
  students: (maKhoaHoc) =>
    api.get('/QuanLyKhoaHoc/LayThongTinHocVienKhoaHoc', withParams({ maKhoaHoc })),

  // Thêm / Sửa / Xóa / Upload ảnh
  add: (data) =>
    api.post('/QuanLyKhoaHoc/ThemKhoaHoc', withGroupBody(data)),
  update: (data) =>
    api.put('/QuanLyKhoaHoc/CapNhatKhoaHoc', withGroupBody(data)),
  remove: (maKhoaHoc) =>
    api.delete('/QuanLyKhoaHoc/XoaKhoaHoc', withParams({ maKhoaHoc })),
  uploadImage: (formData) =>
    api.post('/QuanLyKhoaHoc/UploadHinhAnhKhoaHoc', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),

  // Ghi danh & hủy ghi danh
  enroll: (data) =>
    api.post('/QuanLyKhoaHoc/GhiDanhKhoaHoc', data),
  requestEnrollment: (data) =>
    api.post('/QuanLyKhoaHoc/DangKyKhoaHoc', data),
  cancelEnrollment: (data) =>
    api.post('/QuanLyKhoaHoc/HuyGhiDanh', data),
};

export const userApi = {
  // Xác thực & danh sách
  login: (data) =>
    api.post('/QuanLyNguoiDung/DangNhap', data),
  register: (data) =>
    api.post('/QuanLyNguoiDung/DangKy', withGroupBody(data)),
  types: () =>
    api.get('/QuanLyNguoiDung/LayDanhSachLoaiNguoiDung'),
  list: () =>
    api.get('/QuanLyNguoiDung/LayDanhSachNguoiDung', withParams({ MaNhom: group })),
  paged: (params = {}) =>
    api.get('/QuanLyNguoiDung/LayDanhSachNguoiDung_PhanTrang', withParams({ MaNhom: group, ...params })),
  search: (tuKhoa) =>
    api.get('/QuanLyNguoiDung/TimKiemNguoiDung', withParams({ tuKhoa, MaNhom: group })),
  profile: (taiKhoan) =>
    api.post('/QuanLyNguoiDung/ThongTinTaiKhoan', { taiKhoan }),

  // Thêm / Sửa / Xóa
  add: (data) =>
    api.post('/QuanLyNguoiDung/ThemNguoiDung', withGroupBody(data)),
  update: (data) =>
    api.put('/QuanLyNguoiDung/CapNhatThongTinNguoiDung', withGroupBody(data)),
  remove: (taiKhoan) =>
    api.delete('/QuanLyNguoiDung/XoaNguoiDung', withParams({ taiKhoan })),

  // Khóa học theo trạng thái của người dùng
  pendingCourses: (taiKhoan) =>
    api.post('/QuanLyNguoiDung/LayDanhSachKhoaHocChoXetDuyet', { taiKhoan }),
  approvedCourses: (taiKhoan) =>
    api.post('/QuanLyNguoiDung/LayDanhSachKhoaHocDaXetDuyet', { taiKhoan }),
  coursesNotEnrolled: (taiKhoan) =>
    api.post('/QuanLyNguoiDung/LayDanhSachKhoaHocChuaGhiDanh', { taiKhoan }),

  // Học viên theo trạng thái của khóa học
  usersNotEnrolled: (maKhoaHoc) =>
    api.post('/QuanLyNguoiDung/LayDanhSachNguoiDungChuaGhiDanh', { maKhoaHoc }),
  pendingStudents: (maKhoaHoc) =>
    api.post('/QuanLyNguoiDung/LayDanhSachHocVienChoXetDuyet', { maKhoaHoc }),
  enrolledStudents: (maKhoaHoc) =>
    api.post('/QuanLyNguoiDung/LayDanhSachHocVienKhoaHoc', { maKhoaHoc }),
};