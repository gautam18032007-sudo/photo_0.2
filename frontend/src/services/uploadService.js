import API from "./api";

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
  return res.data;
};
