import API from "./api";

export const processMedia = (data) => {
  return API.post("/process", data);
};

export const getTaskStatus = (taskId) => {
  return API.get(`/process/status/${taskId}`);
};
