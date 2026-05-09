import API from "../../services/api";

export const multimediaService = {
  health: async () => API.get("/../health"),
  aiCommand: (command, projectId = null, context = {}) => API.post("/ai/command", { command, project_id: projectId, context }),
  aiHistory: (projectId = null) => API.get(`/ai/history${projectId ? `?project_id=${projectId}` : ""}`),
  getTimeline: (projectId) => API.get(`/timeline/${projectId}`),
  saveTimeline: (projectId, tracks = [], settings = {}) => API.put(`/timeline/${projectId}`, { tracks, settings }),
  generateSubtitles: (fileId, language = "auto") => API.post("/subtitles/generate", { file_id: fileId, language }),
  exportProject: (projectId, exportType = "mp4", preset = "youtube_1080p", settings = {}) => API.post(`/exports/${projectId}`, { export_type: exportType, preset, settings }),
  getTemplates: () => API.get("/templates"),
};
