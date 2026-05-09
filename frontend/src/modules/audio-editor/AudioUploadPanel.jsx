import { useRef, useState } from "react";
import GlassPanel from "../ui/GlassPanel";
import { uploadFile } from "../../services/uploadService";
import { useApp } from "../../context/AppContext";

export default function AudioUploadPanel({ projectId = null }) {
  const inputRef = useRef(null);
  const { setCurrentFile, setUploadedFiles, setIsUploading, setUploadProgress, addNotification } = useApp();
  const [status, setStatus] = useState("");

  const handleUpload = async (file) => {
    if (!file) return;
    if (!file.type.startsWith("audio/")) return setStatus("Please select an audio file.");
    setIsUploading(true); setUploadProgress(0); setStatus(`Uploading ${file.name}...`);
    try {
      const data = await uploadFile(file, setUploadProgress, projectId);
      setCurrentFile(data); setUploadedFiles((prev) => [data, ...prev]);
      setStatus(`Audio ready: ${data.original_name || data.filename}`);
      addNotification?.("Audio uploaded", "success");
    } catch (err) {
      const msg = err.response?.data?.detail || err.friendlyMessage || "Audio upload failed";
      setStatus(msg); addNotification?.(msg, "error");
    } finally { setIsUploading(false); }
  };

  return (
    <GlassPanel title="Audio Upload">
      <div className="dropzone" onClick={() => inputRef.current?.click()} onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); handleUpload(e.dataTransfer.files?.[0]); }}>Drop WAV/MP3 files or browse</div>
      <input ref={inputRef} type="file" hidden accept="audio/*" onChange={(e) => handleUpload(e.target.files?.[0])} />
      {status && <p className="muted">{status}</p>}
    </GlassPanel>
  );
}
