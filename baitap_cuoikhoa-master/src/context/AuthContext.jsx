import { createContext, useCallback, useContext, useMemo, useState } from 'react';

const AuthContext = createContext(null);

const USER_KEY = 'currentUser';
const TOKEN_KEY = 'accessToken';
const ADMIN_ROLES = new Set(['GV', 'AD']);

function readStoredUser() {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function normalizeAccount(payload) {
  if (!payload) return null;
  if (Array.isArray(payload)) return payload[0] || null;
  if (typeof payload === 'object' && payload.content) {
    return Array.isArray(payload.content) ? payload.content[0] || null : payload.content;
  }
  return payload;
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readStoredUser);

  const login = useCallback((payload) => {
    const account = normalizeAccount(payload);
    if (!account) return;

    const token =
      account.accessToken ||
      account.token ||
      payload?.accessToken ||
      payload?.token;

    try {
      if (token) {
        localStorage.setItem(TOKEN_KEY, token);
      }
      localStorage.setItem(USER_KEY, JSON.stringify(account));
    } catch {
      // Bỏ qua nếu localStorage bị chặn hoặc đầy bộ nhớ
    }

    setUser(account);
  }, []);

  const logout = useCallback(() => {
    try {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
    } catch {
      // Bỏ qua lỗi truy cập storage nếu có
    }
    setUser(null);
  }, []);

  const isLoggedIn = Boolean(user);
  const isAdmin = ADMIN_ROLES.has(user?.maLoaiNguoiDung);

  const value = useMemo(
    () => ({
      user,
      login,
      logout,
      isLoggedIn,
      isAdmin,
    }),
    [user, login, logout, isLoggedIn, isAdmin]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth phải được sử dụng bên trong AuthProvider');
  }
  return context;
}