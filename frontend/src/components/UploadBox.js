import { useState, useRef } from "react";
import { useApp } from "../context/AppContext";
import "../styles/upload.css";

export default function UploadBox({ onFileSelected }) {
  const fileInputRef = useRef(null);
  const { addNotification } = useApp();
  const [isDragging, setIsDragging] = useState(false);

  const ALLOWED_TYPES = {
    image: ["image/jpeg", "image/png", "image/webp", "image/gif"],
    video: ["video/mp4", "video/mpeg", "video/quicktime", "video/x-msvideo"],
    audio: ["audio/mpeg", "audio/wav", "audio/ogg", "audio/webm"],
  };

  const MAX_FILE_SIZE = 100 * 1024 * 1024; // 100MB

  const validateFile = (file) => {
    // Check file size
    if (file.size > MAX_FILE_SIZE) {
      addNotification(`File too large (max 100MB)`, "error");
      return false;
    }

    // Check file type
    let isValid = false;
    let fileType = "";

    for (const [type, mimes] of Object.entries(ALLOWED_TYPES)) {
      if (mimes.includes(file.type)) {
        isValid = true;
        fileType = type;
        break;
      }
    }

    if (!isValid) {
      addNotification(`Unsupported file type: ${file.type}`, "error");
      return false;
    }

    return true;
  };

  const handleFileSelect = (file) => {
    if (validateFile(file)) {
      onFileSelected(file);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    const files = e.dataTransfer.files;
    if (files.length > 0) {
      handleFileSelect(files[0]);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleInputChange = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      handleFileSelect(e.target.files[0]);
    }
  };

  return (
    <div
      className={`upload-box ${isDragging ? "dragging" : ""}`}
      onDrop={handleDrop}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onClick={() => fileInputRef.current?.click()}
    >
      <input
        ref={fileInputRef}
        type="file"
        onChange={handleInputChange}
        style={{ display: "none" }}
        accept="image/*,video/*,audio/*"
      />

      <div className="upload-content">
        <div className="upload-icon">📁</div>
        <h3>Drop your file here</h3>
        <p>or click to browse</p>
        <small>Image, video, or audio • Max 100MB</small>
      </div>
    </div>
  );
}

