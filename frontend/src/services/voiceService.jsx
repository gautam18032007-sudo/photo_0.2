import API from "./api";

export const cloneVoice = async (data) => {
  const res = await API.post("/voice/voice-clone", data);
  return res.data;
};
