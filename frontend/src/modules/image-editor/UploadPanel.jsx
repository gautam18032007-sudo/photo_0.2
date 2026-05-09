import { useRef, useState } from "react";
import GlassPanel from "../ui/GlassPanel";
import { uploadFile } from "../../services/uploadService";
import { useApp } from "../../context/AppContext";

export default function UploadPanel({ projectId = null }) {
  const inputRef = useRef(null);
  const { setCurrentFile, setUploadedFiles, setIsUploading, setUploadProgress, addNotification } = useApp();
  const [status, setStatus] = useState("");

  const handleUpload = async (file) => {
    if (!file) return;
    setStatus(`Uploading ${file.name}...`);
    setIsUploading(true);
    setUploadProgress(0);
    try {
      const data = await uploadFile(file, setUploadProgress, projectId);
      setCurrentFile(data);
      setUploadedFiles((prev) => [data, ...prev]);
      setStatus(`Uploaded: ${data.original_name || data.filename}`);
      addNotification?.("File uploaded successfully", "success");
    } catch (err) {
      const msg = err.response?.data?.detail || err.friendlyMessage || "Upload failed";
      setStatus(msg);
      addNotification?.(msg, "error");
    } finally {
      setIsUploading(false);
    }
  };

  const onDrop = (e) => {
    e.preventDefault();
    handleUpload(e.dataTransfer.files?.[0]);
  };

  return (
    <GlassPanel title="Upload Panel">
      <div
        className="dropzone"
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => e.preventDefault()}
        onDrop={onDrop}
      >
        Drop image/video/audio files or browse
      </div>
      <input ref={inputRef} type="file" hidden accept="image/*,video/*,audio/*" onChange={(e) => handleUpload(e.target.files?.[0])} />
      {status && <p className="muted">{status}</p>}
    </GlassPanel>
  );
}
