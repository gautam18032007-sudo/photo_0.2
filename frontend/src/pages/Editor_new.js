import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useApp } from "../context/AppContext";
import UploadBox from "../components/UploadBox";
import "../styles/editor.css";

export default function Editor() {
  const nav = useNavigate();
  const {
    currentFile, setCurrentFile,
    editorMode, setEditorMode,
    layers, setLayers,
    isProcessing, setIsProcessing,
    processingStatus, setProcessingStatus,
    addNotification, setGlobalError,
    addToHistory
  } = useApp();

  const [fileType, setFileType] = useState("");
  const [previewUrl, setPreviewUrl] = useState("");
  const [showUploadBox, setShowUploadBox] = useState(true);
  const [selectedLayer, setSelectedLayer] = useState(null);
  const [editorSettings, setEditorSettings] = useState({
    brightness: 100,
    contrast: 100,
    blur: 0,
  });

  const detectFileType = (file) => {
    if (file.type.startsWith("image/")) return "image";
    if (file.type.startsWith("video/")) return "video";
    if (file.type.startsWith("audio/")) return "audio";
    return "";
  };

  const handleFileSelected = async (file) => {
    try {
      const type = detectFileType(file);
      if (!type) {
        setGlobalError("Unsupported file type");
        return;
      }

      setFileType(type);
      setShowUploadBox(false);
      setCurrentFile(file);

      const url = URL.createObjectURL(file);
      setPreviewUrl(url);

      const newLayer = {
        id: Date.now(),
        name: file.name,
        type: type,
        src: url,
        opacity: 100,
        visible: true,
      };

      setLayers([newLayer]);
      setSelectedLayer(newLayer.id);
      addToHistory({ layers: [newLayer] });
      addNotification(`${type.toUpperCase()} file loaded`, "success");
    } catch (error) {
      setGlobalError(error.message || "Failed to load file");
    }
  };

  const handleRemoveFile = () => {
    setCurrentFile(null);
    setPreviewUrl("");
    setFileType("");
    setLayers([]);
    setShowUploadBox(true);
    addNotification("File removed", "info");
  };

  const handleProcessAI = async () => {
    if (!previewUrl) {
      setGlobalError("Please upload a file first");
      return;
    }

    setIsProcessing(true);
    setProcessingStatus("Processing with AI...");

    try {
      await new Promise(resolve => setTimeout(resolve, 2000));
      setProcessingStatus("Complete!");
      addNotification("AI processing complete!", "success");
      setEditorMode("manual");
      addToHistory({ action: "ai_process", timestamp: Date.now() });
    } catch (error) {
      setGlobalError(error.message || "Processing failed");
    } finally {
      setIsProcessing(false);
      setProcessingStatus("");
    }
  };

  const handleDownload = () => {
    if (!previewUrl) {
      addNotification("No file to download", "error");
      return;
    }

    const link = document.createElement("a");
    link.href = previewUrl;
    link.download = currentFile?.name || `download.${fileType}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    addNotification("Download started", "success");
  };

  return (
    <div className="editor-container">
      <div className="editor-header">
        <div className="editor-title">
          <h2>
            {currentFile ? `Editing: ${currentFile.name}` : "AI Editor"}
          </h2>
          <p className="mode-badge">
            Mode: <span className={editorMode}>{editorMode.toUpperCase()}</span>
          </p>
        </div>

        <div className="editor-controls">
          <div className="mode-toggle">
            <button
              className={`mode-btn ${editorMode === "manual" ? "active" : ""}`}
              onClick={() => setEditorMode("manual")}
            >
              Manual Edit
            </button>
            <button
              className={`mode-btn ${editorMode === "ai" ? "active" : ""}`}
              onClick={() => setEditorMode("ai")}
            >
              AI Mode
            </button>
          </div>
        </div>
      </div>

      <div className="editor-layout">
        {/* Left Sidebar */}
        <div className="editor-sidebar">
          <div className="sidebar-section">
            <h3>Layers</h3>
            <div className="layer-list">
              {layers.map((layer) => (
                <div
                  key={layer.id}
                  className={`layer-item ${selectedLayer === layer.id ? "active" : ""}`}
                  onClick={() => setSelectedLayer(layer.id)}
                >
                  <span className={`layer-type ${layer.type}`}>{layer.type}</span>
                  <span className="layer-name">{layer.name}</span>
                </div>
              ))}
              {layers.length === 0 && (
                <p className="empty-state">No layers yet</p>
              )}
            </div>
          </div>

          <div className="sidebar-section">
            <h3>Tools</h3>
            <div className="tool-buttons">
              <button className="tool-btn" title="Crop">✂️ Crop</button>
              <button className="tool-btn" title="Rotate">🔄 Rotate</button>
              <button className="tool-btn" title="Flip">↔️ Flip</button>
              <button className="tool-btn" title="Remove BG">🗑️ Remove BG</button>
            </div>
          </div>
        </div>

        {/* Main Canvas Area */}
        <div className="editor-main">
          {showUploadBox ? (
            <div className="upload-area">
              <UploadBox onFileSelected={handleFileSelected} />
            </div>
          ) : (
            <>
              <div className="canvas-area">
                {fileType && previewUrl ? (
                  <div className="preview-wrapper">
                    {fileType === "image" && (
                      <img
                        src={previewUrl}
                        alt="preview"
                        className="preview-media"
                        style={{
                          filter: `brightness(${editorSettings.brightness}%) contrast(${editorSettings.contrast}%) blur(${editorSettings.blur}px)`,
                        }}
                      />
                    )}
                    {fileType === "video" && (
                      <video src={previewUrl} controls className="preview-media" />
                    )}
                    {fileType === "audio" && (
                      <div className="audio-preview">
                        <div className="audio-icon">🎵</div>
                        <audio src={previewUrl} controls />
                      </div>
                    )}
                  </div>
                ) : null}
              </div>

              {fileType === "image" && (
                <div className="image-tools-panel">
                  <div className="tool-slider">
                    <label>Brightness: {editorSettings.brightness}%</label>
                    <input
                      type="range"
                      min="0"
                      max="200"
                      value={editorSettings.brightness}
                      onChange={(e) =>
                        setEditorSettings(prev => ({
                          ...prev,
                          brightness: e.target.value,
                        }))
                      }
                    />
                  </div>
                  <div className="tool-slider">
                    <label>Contrast: {editorSettings.contrast}%</label>
                    <input
                      type="range"
                      min="0"
                      max="200"
                      value={editorSettings.contrast}
                      onChange={(e) =>
                        setEditorSettings(prev => ({
                          ...prev,
                          contrast: e.target.value,
                        }))
                      }
                    />
                  </div>
                  <div className="tool-slider">
                    <label>Blur: {editorSettings.blur}px</label>
                    <input
                      type="range"
                      min="0"
                      max="20"
                      value={editorSettings.blur}
                      onChange={(e) =>
                        setEditorSettings(prev => ({
                          ...prev,
                          blur: e.target.value,
                        }))
                      }
                    />
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* Right Properties Panel */}
        <div className="editor-properties">
          {fileType && (
            <>
              <div className="properties-section">
                <h3>File Info</h3>
                <div className="info-box">
                  <p>
                    <strong>Type:</strong> {fileType.toUpperCase()}
                  </p>
                  <p>
                    <strong>Name:</strong> {currentFile?.name}
                  </p>
                  <p>
                    <strong>Size:</strong>{" "}
                    {(currentFile?.size / 1024 / 1024).toFixed(2)} MB
                  </p>
                </div>
              </div>

              <div className="properties-section">
                <h3>Quick Actions</h3>
                <div className="action-buttons">
                  <button
                    className="action-btn"
                    onClick={handleProcessAI}
                    disabled={isProcessing}
                  >
                    {isProcessing ? "Processing..." : "🤖 Auto Edit"}
                  </button>
                  <button className="action-btn" onClick={handleDownload}>
                    ⬇️ Download
                  </button>
                  <button
                    className="action-btn danger"
                    onClick={handleRemoveFile}
                  >
                    🗑️ Remove
                  </button>
                </div>
              </div>

              {editorMode === "ai" && (
                <div className="properties-section">
                  <h3>AI Instructions</h3>
                  <div className="ai-box">
                    <input
                      type="text"
                      placeholder="e.g., blur background"
                      className="ai-input"
                      defaultValue=""
                    />
                    <button className="ai-btn">Submit</button>
                  </div>
                </div>
              )}

              {isProcessing && (
                <div className="properties-section">
                  <h3>Processing</h3>
                  <div className="status-box">
                    <div className="spinner"></div>
                    <p>{processingStatus}</p>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
