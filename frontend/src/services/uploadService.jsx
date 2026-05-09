import API from "./api";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:8000/api";
const MEDIA_BASE = API_BASE.replace(/\/api\/?$/, "");

const withMediaBase = (data) => {
  if (!data || typeof data !== "object") return data;
  const next = { ...data };
  ["url", "file_path"].forEach((key) => {
    if (next[key] && typeof next[key] === "string" && next[key].startsWith("/")) {
      next[key] = `${MEDIA_BASE}${next[key]}`;
    }
  });
  return next;
};

export const uploadFile = async (file, onProgress = null, projectId = null) => {
  const fd = new FormData();
  fd.append("file", file);
  if (projectId) fd.append("project_id", projectId);

  const res = await API.post("/upload", fd, {
    headers: { "Content-Type": "multipart/form-data" },
    onUploadProgress: onProgress
      ? (e) => {
          const percent = Math.round((e.loaded * 100) / (e.total || 1));
          onProgress(percent);
        }
      : undefined,
  });
  return withMediaBase(res.data);
};
