import { useState, useEffect, useCallback } from "react";
import { useApp } from "../context/AppContext";
import * as authAPI from "../services/authService";

export default function useAuth() {
  const { user, token, login: ctxLogin, logout: ctxLogout } = useApp();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (token && !user) {
      authAPI.getMe().then(data => {
        ctxLogin({ token, user: data });
      }).catch(() => {
        ctxLogout();
      });
    }
  }, [token, user, ctxLogin, ctxLogout]);

  const login = useCallback(async (email, password) => {
    setLoading(true);
    setError(null);
    try {
      const data = await authAPI.login({ email, password });
      ctxLogin(data);
      return data;
    } catch (err) {
      setError(err.friendlyMessage || err.response?.data?.detail || err.message || "Login failed");
      throw err;
    } finally {
      setLoading(false);
    }
  }, [ctxLogin]);

  const register = useCallback(async (email, password, fullName = "") => {
    setLoading(true);
    setError(null);
    try {
      const data = await authAPI.register({ email, password, full_name: fullName });
      return data;
    } catch (err) {
      setError(err.friendlyMessage || err.response?.data?.detail || err.message || "Registration failed");
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const logout = useCallback(() => {
    ctxLogout();
  }, [ctxLogout]);

  return { user, login, register, logout, loading, error, isAuthenticated: !!token };
}
