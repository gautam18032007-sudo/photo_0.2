import { useState, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useApp } from "../context/AppContext";
import useUpload from "../hooks/useUpload";
import Navbar from "../components/Navbar";
import ImageCropper from "../components/editor/ImageCropper";
import EditorCanvas from "../components/editor/EditorCanvas";
import FiltersPanel from "../components/editor/FiltersPanel";
import DrawTool from "../components/editor/DrawTool";
import LayersPanel from "../components/editor/LayersPanel";
import ExportPanel from "../components/editor/ExportPanel";
import Toolbar from "../components/editor/Toolbar";
import { FiUpload, FiImage, FiX } from "react-icons/fi";
import "../styles/editor.css";

export default function Editor() {
  const nav = useNavigate();
  const { upload, loading: uploadLoading } = useUpload();
  const {
    user, addNotification, uploadProgress, isUploading, setGlobalError,
    originalImage, setOriginalImage, croppedImage, setCroppedImage,
    editedImage, setEditedImage, activeStage, setActiveStage,
    setCurrentFile, addLayer, resetEditor, canUndo, canRedo,
    undo, redo, filterData, drawToolData
  } = useApp();

  const [previewUrl, setPreviewUrl] = useState("");
  const [fileType, setFileType] = useState("");
  const [rightPanel, setRightPanel] = useState(null);
  const [filterStyle, setFilterStyle] = useState({});
  const [activeCanvasTool, setActiveCanvasTool] = useState("select");
  const canvasRef = useRef(null);

  const hasImage = !!previewUrl;

  const handleUpload = async (file) => {
    if (!file) return;
    try {
      const res = await upload(file);
      const url = res?.url || URL.createObjectURL(file);
      setPreviewUrl(url);
      setOriginalImage(url);
      setFileType(file.type.startsWith("image/") ? "image" : file.type.startsWith("video/") ? "video" : "audio");
      setCurrentFile(file);
      addLayer({
        src: url,
        name: file.name,
        type: "image",
        visible: true,
        locked: false,
      });
      addNotification("Image uploaded", "success");
      setActiveStage("crop");
      setRightPanel(null);
    } catch (e) {
      setGlobalError("Upload failed");
      console.error(e);
    }
  };

  const handleCropComplete = (croppedUrl) => {
    setCroppedImage(croppedUrl);
    setPreviewUrl(croppedUrl);
    setActiveStage("edit");
    addNotification("Crop applied", "success");
  };

  const handleCancelCrop = () => {
    setPreviewUrl(originalImage);
    setActiveStage("edit");
  };

  const handleNextStage = () => {
    const stages = ["upload", "crop", "edit", "export"];
    const idx = stages.indexOf(activeStage);
    if (idx < stages.length - 1) {
      setActiveStage(stages[idx + 1]);
    }
  };

  const handleImageChange = (url) => {
    setEditedImage(url);
  };

  const handleApplyFilter = () => {
    const filters = [];
    if (filterData.brightness !== 1) filters.push(`brightness(${filterData.brightness})`);
    if (filterData.contrast !== 1) filters.push(`contrast(${filterData.contrast})`);
    if (filterData.saturation !== 1) filters.push(`saturate(${filterData.saturation})`);
    if (filterData.blur > 0) filters.push(`blur(${filterData.blur}px)`);
    if (filterData.grayscale > 0) filters.push(`grayscale(${filterData.grayscale})`);
    setFilterStyle({ filter: filters.join(" ") });
  };

  const handlePreviewFilter = (newData) => {
    const filters = [];
    if (newData.brightness !== 1) filters.push(`brightness(${newData.brightness})`);
    if (newData.contrast !== 1) filters.push(`contrast(${newData.contrast})`);
    if (newData.saturation !== 1) filters.push(`saturate(${newData.saturation})`);
    if (newData.blur > 0) filters.push(`blur(${newData.blur}px)`);
    if (newData.grayscale > 0) filters.push(`grayscale(${newData.grayscale})`);
    setFilterStyle({ filter: filters.join(" ") });
  };

  const handleDrawToolChange = (toolId) => {
    setActiveCanvasTool(toolId);
  };

  const handleExportCanvas = (format, quality) => {
    if (canvasRef.current && canvasRef.current.exportCanvas) {
      return canvasRef.current.exportCanvas(format, quality);
    }
    return previewUrl;
  };

  const renderMainContent = () => {
    switch (activeStage) {
      case "upload":
        return (
          <div className="upload-stage">
            <label className="upload-dropzone">
              <input
                type="file"
                accept="image/*,video/*,audio/*"
                hidden
                onChange={(e) => handleUpload(e.target.files[0])}
              />
              <div className="upload-icon"><FiUpload size={48} /></div>
              <h3>Drop your image here</h3>
              <p>or click to browse</p>
              <div className="upload-formats">
                <span>JPG</span>
                <span>PNG</span>
                <span>WEBP</span>
              </div>
              {uploadLoading && (
                <div className="upload-progress">
                  <div className="upload-progress-bar" style={{ width: `${uploadProgress}%` }} />
                  <span>{uploadProgress}%</span>
                </div>
              )}
            </label>
          </div>
        );

      case "crop":
        return (
          <div className="crop-stage">
            {hasImage ? (
              <ImageCropper
                imageUrl={originalImage || previewUrl}
                onCropComplete={handleCropComplete}
                onCancel={handleCancelCrop}
              />
            ) : (
              <div className="empty-stage">
                <p>Upload an image first to crop</p>
              </div>
            )}
          </div>
        );

      case "edit":
      case "export":
        return (
          <div className="edit-stage">
            {hasImage ? (
              <div className="edit-workspace">
                <div className="edit-canvas-area" style={filterStyle}>
                  <EditorCanvas
                    ref={canvasRef}
                    imageUrl={croppedImage || previewUrl}
                    onImageChange={handleImageChange}
                    activeTool={activeCanvasTool}
                    drawSettings={drawToolData}
                  />
                </div>
              </div>
            ) : (
              <div className="empty-stage">
                <p>Upload an image to start editing</p>
              </div>
            )}
          </div>
        );

      default:
        return null;
    }
  };

  const renderRightPanel = () => {
    switch (rightPanel) {
      case "filters":
        return (
          <div className="right-panel">
            <div className="panel-header">
              <h4>Filters</h4>
              <button className="panel-close" onClick={() => setRightPanel(null)}>
                <FiX size={16} />
              </button>
            </div>
            <FiltersPanel
              onApplyFilter={handleApplyFilter}
              onPreviewFilter={handlePreviewFilter}
              onResetFilters={() => setFilterStyle({})}
            />
          </div>
        );
      case "draw":
        return (
          <div className="right-panel">
            <div className="panel-header">
              <h4>Drawing</h4>
              <button className="panel-close" onClick={() => setRightPanel(null)}>
                <FiX size={16} />
              </button>
            </div>
            <DrawTool onToolChange={handleDrawToolChange} />
          </div>
        );
      case "layers":
        return (
          <div className="right-panel">
            <div className="panel-header">
              <h4>Layers</h4>
              <button className="panel-close" onClick={() => setRightPanel(null)}>
                <FiX size={16} />
              </button>
            </div>
            <LayersPanel />
          </div>
        );
      case "export":
        return (
          <div className="right-panel">
            <div className="panel-header">
              <h4>Export</h4>
              <button className="panel-close" onClick={() => setRightPanel(null)}>
                <FiX size={16} />
              </button>
            </div>
            <ExportPanel imageUrl={editedImage || previewUrl} onExportCanvas={handleExportCanvas} />
          </div>
        );
      default:
        return activeStage === "export" ? (
          <div className="right-panel">
            <div className="panel-header">
              <h4>Export</h4>
            </div>
            <ExportPanel imageUrl={editedImage || previewUrl} onExportCanvas={handleExportCanvas} />
          </div>
        ) : null;
    }
  };

  return (
    <div className="editor-page">
      <Navbar />
      <div className="editor-layout">
        {/* Left Toolbar */}
        <div className="editor-left">
          <Toolbar
            onCrop={() => setActiveStage("crop")}
            onFilter={() => setRightPanel(rightPanel === "filters" ? null : "filters")}
            onText={() => setActiveCanvasTool("select")}
            onDraw={() => {
              setActiveStage("edit");
              setRightPanel(rightPanel === "draw" ? null : "draw");
            }}
            onLayers={() => setRightPanel(rightPanel === "layers" ? null : "layers")}
            onExport={() => {
              setActiveStage("export");
              setRightPanel("export");
            }}
            onUndo={() => {
              undo();
              addNotification("Undo", "info");
            }}
            onRedo={() => {
              redo();
              addNotification("Redo", "info");
            }}
            onNextStage={handleNextStage}
            activeStage={activeStage}
            hasImage={hasImage}
          />
        </div>

        {/* Center Canvas */}
        <div className="editor-center">
          {renderMainContent()}
        </div>

        {/* Right Panel */}
        {renderRightPanel()}
      </div>
    </div>
  );
}
