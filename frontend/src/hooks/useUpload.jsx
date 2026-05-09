import { useState, useCallback } from "react";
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
      const res = await uploadFile(file, (percent) => {
        setUploadProgress(percent);
      }, projectId);
      addNotification("File uploaded successfully", "success");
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
