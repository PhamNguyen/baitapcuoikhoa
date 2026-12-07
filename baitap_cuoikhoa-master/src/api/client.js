import axios from 'axios';

export const API_BASE = (import.meta.env.VITE_API_BASE_URL || 'https://elearningnew.cybersoft.edu.vn/api').replace(/\/$/, '');
export const api = axios.create({ baseURL: API_BASE, timeout: 25000 });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('accessToken');
  const cyberToken = import.meta.env.VITE_CYBERSOFT_TOKEN;
  config.headers = config.headers || {};
  if (token) config.headers.Authorization = `Bearer ${token}`;
  if (cyberToken) config.headers.TokenCybersoft = cyberToken;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const payload = error?.response?.data;
    const message = payload?.content || payload?.message || payload?.Message || payload || error.message || 'Có lỗi xảy ra';
    const readable = typeof message === 'string' ? message : JSON.stringify(message);
    return Promise.reject(new Error(readable));
  },
);

export const group = import.meta.env.VITE_MA_NHOM || 'GP01';
