import API from "./api";

export const aiCommand = (command, projectId = null, context = {}) =>
  API.post("/ai/command", { command, project_id: projectId, context });

export const aiHistory = (projectId = null) =>
  API.get(`/ai/history${projectId ? `?project_id=${projectId}` : ""}`);

export const getTimeline = (projectId) => API.get(`/timeline/${projectId}`);

export const saveTimeline = (projectId, tracks = [], settings = {}) =>
  API.put(`/timeline/${projectId}`, { tracks, settings });

export const addTimelineClip = (projectId, clip) => API.post(`/timeline/${projectId}/clip`, clip);

export const generateSubtitles = (fileId, language = "auto", burnIn = false) =>
  API.post("/subtitles/generate", { file_id: fileId, language, burn_in: burnIn });

export const createExport = (projectId, exportType = "mp4", preset = "youtube_1080p", settings = {}) =>
  API.post(`/exports/${projectId}`, { export_type: exportType, preset, settings });

export const exportStatus = (jobId) => API.get(`/exports/${jobId}/status`);

export const getTemplates = () => API.get("/templates");

export const createTemplate = (template_name, template_type = "video", settings_json = {}) =>
  API.post("/templates", { template_name, template_type, settings_json });

export const getPresence = (projectId) => API.get(`/collaboration/${projectId}/presence`);


export const getAIMemory = (projectId = null) =>
  API.get(`/ai/memory${projectId ? `?project_id=${projectId}` : ""}`);

export const saveAIMemory = (preferences = {}, projectId = null) =>
  API.post('/ai/memory', { preferences, project_id: projectId });

export const oneClickConvert = (projectId, formats = ["youtube", "instagram_reel", "youtube_shorts"], fileId = null, settings = {}) =>
  API.post(`/exports/${projectId}/convert`, { file_id: fileId, formats, settings });

export const connectCollaborationSocket = (projectId, token, onMessage) => {
  const base = API.defaults.baseURL.replace(/^http/, 'ws').replace(/\/api$/, '');
  const socket = new WebSocket(`${base}/api/collaboration/${projectId}/ws?token=${encodeURIComponent(token || '')}`);
  socket.onmessage = (event) => {
    try { onMessage?.(JSON.parse(event.data)); } catch { onMessage?.({ type: 'raw', data: event.data }); }
  };
  return socket;
};
