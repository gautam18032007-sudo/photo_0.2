import API from "./api";

export const processMedia = (data) => API.post("/process", data);
export const getTaskStatus = (taskId) => API.get(`/process/status/${taskId}`);
