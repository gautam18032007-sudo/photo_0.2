import API from "./api";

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

export const enhanceAudio = (file, noiseReduction = 0.75) => {
  const fd = new FormData();
  fd.append("file", file);
  fd.append("noise_reduction", noiseReduction);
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

export const getProjects = (skip = 0, limit = 20) => {
  return API.get(`/projects?skip=${skip}&limit=${limit}`);
};

export const getProject = (id) => {
  return API.get(`/projects/${id}`);
};

export const deleteProject = (id) => {
  return API.delete(`/projects/${id}`);
};
