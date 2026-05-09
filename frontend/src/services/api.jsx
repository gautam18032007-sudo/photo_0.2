import axios from "axios";

const normalizeBaseURL = (url) => (url || "http://127.0.0.1:8000/api").replace(/\/$/, "");
const API_URL = normalizeBaseURL(import.meta.env.VITE_API_URL);

const API = axios.create({
  baseURL: API_URL,
  timeout: 60000,
  headers: { "Content-Type": "application/json" },
});

API.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (error) => Promise.reject(error)
);

API.interceptors.response.use(
  (response) => response,
  (error) => {
    const isAuthPage = window.location.pathname === "/login" || window.location.pathname === "/register";

    if (!error.response) {
      error.friendlyMessage = "Backend se connection nahi ho raha. Backend terminal me `uvicorn main:app --reload` run rakho aur VITE_API_URL=http://127.0.0.1:8000/api check karo.";
      return Promise.reject(error);
    }

    if (error.response.status === 401 && !isAuthPage) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.location.href = "/login";
    }

    return Promise.reject(error);
  }
);

export const apiBaseURL = API_URL;
export default API;
