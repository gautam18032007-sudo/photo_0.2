import os

BASE = r"c:\Users\pc\Desktop\My_Project\ai-editor-website\frontend\src"

def w(path, content):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "w", encoding="utf-8") as f:
        f.write(content)

# ═══════════════════════════════════════════
# 1. index.js
# ═══════════════════════════════════════════
w(os.path.join(BASE, "index.js"), """import React from "react";
import ReactDOM from "react-dom/client";
import "./styles/global.css";
import App from "./App";

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
""")

# ═══════════════════════════════════════════
# 2. App.js
# ═══════════════════════════════════════════
w(os.path.join(BASE, "App.js"), """import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AppProvider } from "./context/AppContext";
import Navbar from "./components/ui/Navbar";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import EditorPage from "./pages/EditorPage";
import NotificationBar from "./components/ui/NotificationBar";

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <div className="animated-bg" />
        <div className="grain" />
        <NotificationBar />
        <Routes>
          <Route path="/" element={<><Navbar /><Home /></>} />
          <Route path="/login" element={<><Navbar /><Login /></>} />
          <Route path="/register" element={<><Navbar /><Register /></>} />
          <Route path="/dashboard" element={<><Navbar /><Dashboard /></>} />
          <Route path="/editor" element={<><Navbar /><EditorPage /></>} />
        </Routes>
      </BrowserRouter>
    </AppProvider>
  );
}
""")

# ═══════════════════════════════════════════
# 3. context/AppContext.js
# ═══════════════════════════════════════════
w(os.path.join(BASE, "context", "AppContext.js"), """import { createContext, useContext, useState, useCallback } from "react";

const AppContext = createContext();

export function AppProvider({ children }) {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem("user")); } catch { return null; }
  });
  const [token, setToken] = useState(() => localStorage.getItem("token") || "");
  const [projects, setProjects] = useState([]);
  const [currentProject, setCurrentProject] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [globalError, setGlobalError] = useState(null);
  const [notifications, setNotifications] = useState([]);

  const login = useCallback((data) => {
    localStorage.setItem("token", data.token);
    localStorage.setItem("user", JSON.stringify(data.user));
    setToken(data.token);
    setUser(data.user);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setToken("");
    setUser(null);
  }, []);

  const addNotification = useCallback((msg, type = "info") => {
    const id = Date.now() + Math.random();
    setNotifications(prev => [...prev, { id, msg, type }]);
    setTimeout(() => setNotifications(prev => prev.filter(n => n.id !== id)), 4000);
  }, []);

  const clearError = useCallback(() => setGlobalError(null), []);

  return (
    <AppContext.Provider value={{
      user, token, login, logout,
      projects, setProjects,
      currentProject, setCurrentProject,
      uploadProgress, setUploadProgress,
      isUploading, setIsUploading,
      globalError, setGlobalError, clearError,
      notifications, addNotification,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be inside AppProvider");
  return ctx;
};
""")

# ═══════════════════════════════════════════
# 4. services/api.js
# ═══════════════════════════════════════════
w(os.path.join(BASE, "services", "api.js"), """import axios from "axios";

const API_URL = process.env.REACT_APP_API_URL || process.env.VITE_API_URL || "http://localhost:8000";

const API = axios.create({
  baseURL: API_URL,
  timeout: 60000,
});

API.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

API.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.location.href = "/login";
    }
    return Promise.reject(err);
  }
);

export default API;
export { API_URL };
""")

# ═══════════════════════════════════════════
# 5. services/authService.js
# ═══════════════════════════════════════════
w(os.path.join(BASE, "services", "authService.js"), """import API from "./api";

export const login = async (data) => {
  const res = await API.post("/auth/login", data);
  return res.data;
};

export const register = async (data) => {
  const res = await API.post("/auth/register", data);
  return res.data;
};

export const refreshToken = async (refreshToken) => {
  const res = await API.post("/auth/refresh", { refresh_token: refreshToken });
  return res.data;
};

export const getMe = async () => {
  const res = await API.get("/auth/me");
  return res.data;
};
""")

# ═══════════════════════════════════════════
# 6. services/uploadService.js
# ═══════════════════════════════════════════
w(os.path.join(BASE, "services", "uploadService.js"), """import API from "./api";

export const uploadFile = async (file, onProgress = null, projectId = null) => {
  const fd = new FormData();
  fd.append("file", file);
  if (projectId) fd.append("project_id", projectId);
  const res = await API.post("/upload", fd, {
    headers: { "Content-Type": "multipart/form-data" },
    onUploadProgress: onProgress
      ? (e) => onProgress(Math.round((e.loaded * 100) / (e.total || 1)))
      : undefined,
  });
  return res.data;
};
""")

# ═══════════════════════════════════════════
# 7. services/editorService.js
# ═══════════════════════════════════════════
w(os.path.join(BASE, "services", "editorService.js"), """import API from "./api";

export const enhanceImage = (file) => {
  const fd = new FormData();
  fd.append("file", file);
  return API.post("/editor/image/enhance", fd);
};

export const removeBackground = (file) => {
  const fd = new FormData();
  fd.append("file", file);
  return API.post("/editor/image/remove-bg", fd);
};

export const processVideo = (file, effect = "enhance") => {
  const fd = new FormData();
  fd.append("file", file);
  fd.append("effect", effect);
  return API.post("/editor/video/process", fd);
};

export const enhanceAudio = (file) => {
  const fd = new FormData();
  fd.append("file", file);
  return API.post("/editor/audio/enhance", fd);
};

export const sendInstruction = (instruction, projectId = null) => {
  const fd = new FormData();
  fd.append("instruction", instruction);
  if (projectId) fd.append("project_id", projectId);
  return API.post("/editor/instruct", fd);
};

export const createProject = (name, type, mode = "manual") => {
  const fd = new FormData();
  fd.append("name", name);
  fd.append("project_type", type);
  fd.append("mode", mode);
  return API.post("/projects", fd);
};

export const getProjects = (skip = 0, limit = 20) =>
  API.get(`/projects?skip=${skip}&limit=${limit}`);

export const getProject = (id) => API.get(`/projects/${id}`);
export const deleteProject = (id) => API.delete(`/projects/${id}`);
""")

# ═══════════════════════════════════════════
# 8. services/processService.js
# ═══════════════════════════════════════════
w(os.path.join(BASE, "services", "processService.js"), """import API from "./api";

export const processMedia = (data) => API.post("/process", data);
export const getTaskStatus = (taskId) => API.get(`/process/status/${taskId}`);
""")

# ═══════════════════════════════════════════
# 9. hooks/useAuth.js
# ═══════════════════════════════════════════
w(os.path.join(BASE, "hooks", "useAuth.js"), """import { useState, useEffect, useCallback } from "react";
import { useApp } from "../context/AppContext";
import * as authAPI from "../services/authService";

export default function useAuth() {
  const { user, token, login: ctxLogin, logout: ctxLogout } = useApp();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (token && !user) {
      authAPI.getMe().then(data => ctxLogin({ token, user: data })).catch(() => ctxLogout());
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
      setError(err.response?.data?.detail || "Login failed");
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
      setError(err.response?.data?.detail || "Registration failed");
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const logout = useCallback(() => ctxLogout(), [ctxLogout]);

  return { user, login, register, logout, loading, error, isAuthenticated: !!token };
}
""")

# ═══════════════════════════════════════════
# 10. hooks/useUpload.js
# ═══════════════════════════════════════════
w(os.path.join(BASE, "hooks", "useUpload.js"), """import { useState, useCallback } from "react";
import { useApp } from "../context/AppContext";
import { uploadFile } from "../services/uploadService";

export default function useUpload() {
  const { setUploadProgress, setIsUploading, addNotification } = useApp();
  const [loading, setLoading] = useState(false);

  const upload = useCallback(async (file, projectId = null) => {
    setLoading(true);
    setIsUploading(true);
    setUploadProgress(0);
    try {
      const res = await uploadFile(file, (p) => setUploadProgress(p), projectId);
      addNotification("File uploaded", "success");
      return res;
    } catch (err) {
      addNotification(err.response?.data?.detail || "Upload failed", "error");
      throw err;
    } finally {
      setLoading(false);
      setIsUploading(false);
      setUploadProgress(0);
    }
  }, [setUploadProgress, setIsUploading, addNotification]);

  return { upload, loading };
}
""")

# ═══════════════════════════════════════════
# 11. components/ui/Navbar.js
# ═══════════════════════════════════════════
w(os.path.join(BASE, "components", "ui", "Navbar.js"), """import { useNavigate, useLocation } from "react-router-dom";
import { useApp } from "../../context/AppContext";
import useAuth from "../../hooks/useAuth";

export default function Navbar() {
  const nav = useNavigate();
  const loc = useLocation();
  const { isAuthenticated } = useAuth();
  const { user, logout } = useApp();

  const links = [
    { path: "/", label: "Home" },
    { path: "/dashboard", label: "Dashboard" },
    { path: "/editor", label: "Editor" },
  ];

  return (
    <nav style={styles.nav}>
      <div style={styles.inner}>
        <div style={styles.logo} onClick={() => nav("/")}>
          <span style={styles.logoIcon}>AI</span>
          Editor Studio
        </div>
        <div style={styles.links}>
          {links.map(l => (
            <span
              key={l.path}
              style={{...styles.link, ...(loc.pathname === l.path ? styles.linkActive : {})}}
              onClick={() => nav(l.path)}
            >
              {l.label}
            </span>
          ))}
        </div>
        <div style={styles.auth}>
          {isAuthenticated ? (
            <div style={styles.user}>
              <span style={styles.userName}>{user?.full_name || user?.email || "User"}</span>
              <button style={styles.btnOutline} onClick={logout}>Sign Out</button>
            </div>
          ) : (
            <div style={styles.authBtns}>
              <button style={styles.btnOutline} onClick={() => nav("/login")}>Sign In</button>
              <button style={styles.btnFilled} onClick={() => nav("/register")}>Get Started</button>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}

const styles = {
  nav: { position: "fixed", top: 0, left: 0, right: 0, zIndex: 100, backdropFilter: "blur(20px)", borderBottom: "1px solid rgba(255,255,255,0.06)" },
  inner: { maxWidth: "1200px", margin: "0 auto", padding: "14px 24px", display: "flex", alignItems: "center", justifyContent: "space-between" },
  logo: { fontSize: "18px", fontWeight: "800", color: "var(--txt)", cursor: "pointer", display: "flex", alignItems: "center", gap: "8px" },
  logoIcon: { background: "linear-gradient(135deg, var(--jade), var(--sky))", color: "var(--ink)", fontSize: "11px", fontWeight: "900", padding: "4px 8px", borderRadius: "6px" },
  links: { display: "flex", gap: "24px", alignItems: "center" },
  link: { fontSize: "13px", color: "var(--txt2)", cursor: "pointer", transition: "color 0.2s", fontWeight: "500" },
  linkActive: { color: "var(--jade)", fontWeight: "600" },
  auth: { display: "flex", alignItems: "center", gap: "12px" },
  authBtns: { display: "flex", gap: "8px" },
  btnOutline: { background: "transparent", border: "1px solid var(--rim)", color: "var(--txt)", padding: "8px 14px", borderRadius: "8px", fontSize: "12px", fontWeight: "600", cursor: "pointer", fontFamily: "inherit" },
  btnFilled: { background: "linear-gradient(135deg, var(--jade), var(--sky))", color: "var(--ink)", border: "none", padding: "8px 14px", borderRadius: "8px", fontSize: "12px", fontWeight: "700", cursor: "pointer", fontFamily: "inherit" },
  user: { display: "flex", alignItems: "center", gap: "12px" },
  userName: { fontSize: "12px", color: "var(--txt2)", maxWidth: "120px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" },
};
""")

# ═══════════════════════════════════════════
# 12. components/ui/NotificationBar.js
# ═══════════════════════════════════════════
w(os.path.join(BASE, "components", "ui", "NotificationBar.js"), """import { useApp } from "../../context/AppContext";

export default function NotificationBar() {
  const { notifications, globalError, clearError } = useApp();

  return (
    <div style={styles.container}>
      {globalError && (
        <div style={styles.errorBox} onClick={clearError}>
          <span style={styles.errorIcon}>!</span>
          <span style={styles.msg}>{globalError}</span>
          <span style={styles.close}>×</span>
        </div>
      )}
      {notifications.map(n => (
        <div key={n.id} style={{...styles.toast, ...(n.type === "error" ? styles.tError : n.type === "success" ? styles.tSuccess : styles.tInfo)}}>
          {n.msg}
        </div>
      ))}
    </div>
  );
}

const styles = {
  container: { position: "fixed", top: "70px", right: "20px", zIndex: 9999, display: "flex", flexDirection: "column", gap: "8px" },
  errorBox: { background: "rgba(255,92,56,0.15)", border: "1px solid rgba(255,92,56,0.3)", borderRadius: "12px", padding: "12px 16px", color: "#FF5C38", fontSize: "13px", fontWeight: "600", display: "flex", alignItems: "center", gap: "8px", cursor: "pointer", backdropFilter: "blur(10px)" },
  errorIcon: { width: "18px", height: "18px", borderRadius: "50%", background: "#FF5C38", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "12px", fontWeight: "700" },
  close: { marginLeft: "auto", fontSize: "16px" },
  msg: { flex: 1 },
  toast: { padding: "10px 16px", borderRadius: "10px", fontSize: "12px", fontWeight: "500", backdropFilter: "blur(10px)", animation: "fadeIn 0.3s ease", boxShadow: "0 8px 24px rgba(0,0,0,0.3)" },
  tError: { background: "rgba(255,92,56,0.12)", color: "#FF5C38", border: "1px solid rgba(255,92,56,0.2)" },
  tSuccess: { background: "rgba(0,232,122,0.12)", color: "var(--jade)", border: "1px solid rgba(0,232,122,0.2)" },
  tInfo: { background: "rgba(56,196,255,0.12)", color: "var(--sky)", border: "1px solid rgba(56,196,255,0.2)" },
};
""")

print("Frontend core files written (index, App, context, services, hooks, ui components).")
