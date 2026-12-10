import { createContext, useContext, useEffect, useState } from "react";
import { api, getToken, setToken as persistToken, clearToken, AUTH_EXPIRED_EVENT } from "../services/api.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true); // true while the initial /auth/me check runs

  useEffect(() => {
    let cancelled = false;

    async function restoreSession() {
      const token = getToken();
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const res = await api.get("/auth/me");
        if (!cancelled) setUser(res.data);
      } catch {
        // Token missing/expired/invalid — treat as logged out.
        clearToken();
        if (!cancelled) setUser(null);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    restoreSession();
    return () => {
      cancelled = true;
    };
  }, []);

  // Session expired or was revoked (password changed elsewhere, account
  // disabled, admin 12h limit): drop the user so protected pages send them
  // to login instead of showing errors.
  useEffect(() => {
    const onExpired = () => setUser(null);
    window.addEventListener(AUTH_EXPIRED_EVENT, onExpired);
    return () => window.removeEventListener(AUTH_EXPIRED_EVENT, onExpired);
  }, []);

  async function register({ name, email, password, phone }) {
    const res = await api.post("/auth/register", { name, email, password, phone }, { auth: false });
    persistToken(res.data.token);
    setUser(res.data.user);
    return res.data.user;
  }

  /** `otp` = 6-digit authenticator code, for accounts with 2-step login on. */
  async function login(email, password, otp) {
    const res = await api.post("/auth/login", otp ? { email, password, otp } : { email, password }, { auth: false });
    persistToken(res.data.token);
    setUser(res.data.user);
    return res.data.user;
  }

  async function logout() {
    try {
      await api.post("/auth/logout");
    } catch {
      // Stateless JWT — nothing meaningful can fail server-side here, but
      // don't let a network hiccup stop the client from logging out.
    }
    clearToken();
    setUser(null);
  }

  async function updateProfile({ name, phone }) {
    const res = await api.put("/customers/me", { name, phone });
    setUser(res.data);
    return res.data;
  }

  async function changePassword(currentPassword, newPassword) {
    const res = await api.post("/auth/change-password", { currentPassword, newPassword });
    // The server logs out every other device and returns a fresh session for this one.
    if (res?.data?.token) persistToken(res.data.token);
    return res;
  }

  async function forgotPassword(email) {
    return api.post("/auth/forgot-password", { email }, { auth: false });
  }

  async function resetPassword(token, newPassword) {
    return api.post("/auth/reset-password", { token, newPassword }, { auth: false });
  }

  const value = {
    user,
    isAuthenticated: Boolean(user),
    isAdmin: user?.role === "admin",
    loading,
    register,
    login,
    logout,
    updateProfile,
    changePassword,
    forgotPassword,
    resetPassword,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within an AuthProvider");
  return ctx;
}
