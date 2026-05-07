import os

BASE = r"c:\Users\pc\Desktop\My_Project\ai-editor-website\frontend\src"
ROOT = r"c:\Users\pc\Desktop\My_Project\ai-editor-website\frontend"

def w(path, content):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "w", encoding="utf-8") as f:
        f.write(content)

# ═══════════════════════════════════════════
# EditorPage.js — ties all editor components together
# ═══════════════════════════════════════════
w(os.path.join(BASE, "pages", "EditorPage.js"), """import { useState, useRef, useCallback, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useApp } from "../context/AppContext";
import useUpload from "../hooks/useUpload";
import DragUpload from "../components/editor/DragUpload";
import ImageCropper from "../components/editor/ImageCropper";
import EditorCanvas from "../components/editor/EditorCanvas";
import Toolbar from "../components/editor/Toolbar";
import FiltersPanel from "../components/editor/FiltersPanel";
import TextTool from "../components/editor/TextTool";
import DrawTool from "../components/editor/DrawTool";
import LayersPanel from "../components/editor/LayersPanel";
import ExportTool from "../components/editor/ExportTool";
import { processMedia } from "../services/processService";
import { createProject, getProjects } from "../services/editorService";

export default function EditorPage() {
  const nav = useNavigate();
  const [searchParams] = useSearchParams();
  const { addNotification } = useApp();
  const { upload, loading: uploadLoading } = useUpload();

  // Editor state
  const [originalImage, setOriginalImage] = useState(null); // Uploaded file object
  const [originalImageUrl, setOriginalImageUrl] = useState(""); // Data URL
  const [croppedImageUrl, setCroppedImageUrl] = useState("");
  const [currentImageUrl, setCurrentImageUrl] = useState("");
  const [stage, setStage] = useState("upload"); // upload | crop | edit
  const [activeTool, setActiveTool] = useState("select");
  const [toolProps, setToolProps] = useState({});
  const [activePanel, setActivePanel] = useState(null); // filter | text | draw | layers | export
  const [canvasLayers, setCanvasLayers] = useState([]);
  const [processing, setProcessing] = useState(false);
  const canvasRef = useRef(null);

  // Projects
  const [projects, setProjects] = useState([]);
  const [currentProject, setCurrentProject] = useState(null);

  useEffect(() => {
    const pid = searchParams.get("project");
    if (pid) loadProject(Number(pid));
    loadAllProjects();
  }, []);

  const loadAllProjects = async () => {
    try { const res = await getProjects(); setProjects(res.data || []); } catch {}
  };

  const loadProject = async (pid) => {
    try {
      // Project loaded
      setCurrentProject({ id: pid });
    } catch {}
  };

  const handleUpload = async (file) => {
    try {
      const res = await upload(file);
      const url = URL.createObjectURL(file);
      setOriginalImage(file);
      setOriginalImageUrl(url);
      setCurrentImageUrl(url);
      setStage("crop");
      addNotification("Image uploaded — now crop it", "success");
    } catch (e) {
      addNotification("Upload failed", "error");
    }
  };

  const handleCropDone = (croppedUrl) => {
    setCroppedImageUrl(croppedUrl);
    setCurrentImageUrl(croppedUrl);
    setStage("edit");
    addNotification("Crop applied — open editor", "success");
  };

  const handleToolChange = (toolId) => {
    setActiveTool(toolId);
    if (["filter", "text", "draw", "layers", "export"].includes(toolId)) {
      setActivePanel(toolId);
    } else {
      setActivePanel(null);
    }
  };

  const handleAction = (actionId) => {
    if (actionId === "undo") {
      canvasRef.current?.undo?.();
    } else if (actionId === "export") {
      setActivePanel("export");
    }
  };

  const handleExport = ({ format, quality }) => {
    const dataUrl = canvasRef.current?.exportImage?.(format);
    if (!dataUrl) {
      // Fallback: download current image
      const a = document.createElement("a");
      a.href = currentImageUrl || originalImageUrl;
      a.download = `edited_image.${format}`;
      a.click();
      addNotification("Image downloaded", "success");
      return;
    }
    const a = document.createElement("a");
    a.href = dataUrl;
    a.download = `edited_image.${format}`;
    a.click();
    addNotification("Image exported", "success");
  };

  const handleFilterApply = (filterType, value) => {
    canvasRef.current?.applyFilter?.(filterType, value);
  };

  const handleTextAdd = (props) => {
    setToolProps(props);
    setActiveTool("text");
    setTimeout(() => setActiveTool("select"), 100);
  };

  const handleDrawUpdate = (props) => {
    setToolProps(props);
    setActiveTool("draw");
  };

  const handleAIProcess = async (action) => {
    if (!originalImage) return;
    setProcessing(true);
    try {
      const res = await processMedia({ file: originalImage.name, action });
      addNotification(`AI ${action} queued`, "info");
    } catch (e) {
      addNotification("AI processing failed", "error");
    } finally {
      setProcessing(false);
    }
  };

  const renderRightPanel = () => {
    switch (activePanel) {
      case "filter": return <FiltersPanel onApply={handleFilterApply} />;
      case "text": return <TextTool onAdd={handleTextAdd} />;
      case "draw": return <DrawTool onUpdate={handleDrawUpdate} />;
      case "layers": return <LayersPanel layers={canvasLayers} />;
      case "export": return <ExportTool onExport={handleExport} />;
      default: return null;
    }
  };

  return (
    <div style={styles.page}>
      {/* Top bar with project info */}
      <div style={styles.topbar}>
        <div style={styles.breadcrumb}>
          <span style={styles.stageLabel}>{stage.toUpperCase()}</span>
          {processing && <span style={styles.processing}>\\u2726 AI Processing...</span>}
        </div>
        <div style={styles.topActions}>
          {stage === "edit" && (
            <>
              <button style={styles.topBtn} onClick={() => handleAIProcess("enhance")}>AI Enhance</button>
              <button style={styles.topBtn} onClick={() => handleAIProcess("remove background")}>Remove BG</button>
            </>
          )}
          {stage !== "upload" && (
            <button style={styles.topBtnOutline} onClick={() => {
              if (stage === "edit") setStage("crop");
              else if (stage === "crop") setStage("upload");
            }}>Back</button>
          )}
        </div>
      </div>

      <div style={styles.layout}>
        {/* Main canvas area */}
        <div style={styles.mainArea}>
          {stage === "upload" && (
            <DragUpload onUpload={handleUpload} />
          )}
          {stage === "crop" && originalImageUrl && (
            <ImageCropper
              image={originalImageUrl}
              onCropDone={handleCropDone}
              onCancel={() => setStage("upload")}
            />
          )}
          {stage === "edit" && currentImageUrl && (
            <>
              <Toolbar activeTool={activeTool} onToolChange={handleToolChange} onAction={handleAction} />
              <div style={styles.canvasWrapper}>
                <EditorCanvas
                  ref={canvasRef}
                  imageSrc={currentImageUrl}
                  activeTool={activeTool}
                  toolProps={toolProps}
                  onObjectSelect={(obj) => console.log("selected", obj)}
                />
              </div>
            </>
          )}
        </div>

        {/* Right panel */}
        {activePanel && stage === "edit" && (
          <div style={styles.rightPanel}>
            {renderRightPanel()}
          </div>
        )}
      </div>
    </div>
  );
}

const styles = {
  page: { minHeight: "100vh", paddingTop: "60px", display: "flex", flexDirection: "column", background: "var(--ink)" },
  topbar: { display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 20px", borderBottom: "1px solid var(--rim)", background: "var(--surface2)" },
  breadcrumb: { display: "flex", alignItems: "center", gap: "12px" },
  stageLabel: { fontSize: "11px", fontWeight: "700", color: "var(--jade)", textTransform: "uppercase", letterSpacing: "0.1em" },
  processing: { fontSize: "11px", color: "var(--sky)", animation: "pulse 2s infinite" },
  topActions: { display: "flex", gap: "8px" },
  topBtn: { background: "linear-gradient(135deg, var(--jade), var(--sky))", color: "var(--ink)", border: "none", padding: "8px 14px", borderRadius: "8px", fontSize: "12px", fontWeight: "700", cursor: "pointer", fontFamily: "inherit" },
  topBtnOutline: { background: "transparent", border: "1px solid var(--rim)", color: "var(--txt2)", padding: "8px 14px", borderRadius: "8px", fontSize: "12px", fontWeight: "600", cursor: "pointer", fontFamily: "inherit" },
  layout: { flex: 1, display: "flex", overflow: "hidden" },
  mainArea: { flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" },
  canvasWrapper: { flex: 1, padding: "16px", overflow: "hidden" },
  rightPanel: { display: "flex", flexDirection: "column", height: "100%", overflow: "hidden" },
};
""")

# ═══════════════════════════════════════════
# Global CSS
# ═══════════════════════════════════════════
w(os.path.join(BASE, "styles", "global.css"), """@import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&display=swap');

* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

:root {
  --ink: #050A07;
  --ink2: #0A1410;
  --surface: #0F1E18;
  --surface2: #162620;
  --surface3: #1C3028;
  --rim: rgba(255,255,255,0.06);
  --rim2: rgba(255,255,255,0.12);
  --jade: #00E87A;
  --jade-dim: #00B85F;
  --jade-ghost: rgba(0,232,122,0.08);
  --coral: #FF5C38;
  --coral-dim: #CC4A2D;
  --sky: #38C4FF;
  --sky-dim: #2A9FD6;
  --gold: #F5C842;
  --txt: #E8F5EF;
  --txt2: #7FA896;
  --txt3: #4A6B5E;
  --r-sm: 10px;
  --r-md: 16px;
  --r-lg: 24px;
  --r-xl: 32px;
}

body {
  font-family: 'Inter', system-ui, -apple-system, sans-serif;
  background: var(--ink);
  color: var(--txt);
  -webkit-font-smoothing: antialiased;
  overflow-x: hidden;
}

.animated-bg {
  position: fixed;
  inset: 0;
  z-index: -1;
  background: radial-gradient(ellipse at 20% 30%, rgba(0,232,122,0.06) 0%, transparent 50%),
              radial-gradient(ellipse at 80% 70%, rgba(56,196,255,0.05) 0%, transparent 50%);
  animation: bgShift 20s ease-in-out infinite alternate;
  pointer-events: none;
}

.grain {
  position: fixed;
  inset: 0;
  z-index: -1;
  opacity: 0.03;
  pointer-events: none;
  background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E");
  background-repeat: repeat;
  background-size: 200px 200px;
}

@keyframes bgShift {
  0% { transform: scale(1) translate(0, 0); }
  100% { transform: scale(1.1) translate(-20px, -10px); }
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(12px); }
  to { opacity: 1; transform: translateY(0); }
}

@keyframes fadeUp {
  from { opacity: 0; transform: translateY(30px); }
  to { opacity: 1; transform: translateY(0); }
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}

@keyframes shimmer {
  0% { background-position: -200% 0; }
  100% { background-position: 200% 0; }
}

::-webkit-scrollbar {
  width: 6px;
  height: 6px;
}
::-webkit-scrollbar-track {
  background: transparent;
}
::-webkit-scrollbar-thumb {
  background: rgba(255,255,255,0.08);
  border-radius: 100px;
}
::-webkit-scrollbar-thumb:hover {
  background: rgba(255,255,255,0.15);
}

input::placeholder, textarea::placeholder {
  color: var(--txt3);
}

.reactEasyCrop_Container {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  overflow: hidden;
  user-select: none;
  touch-action: none;
  cursor: move;
  border-radius: var(--r-md);
}

.reactEasyCrop_Image,
.reactEasyCrop_Video {
  max-width: 100%;
  max-height: 100%;
  margin: auto;
  position: absolute;
  top: 0;
  bottom: 0;
  left: 0;
  right: 0;
  will-change: transform;
}

.reactEasyCrop_CropArea {
  position: absolute;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);
  border: 1px dashed rgba(0,232,122,0.5);
  box-sizing: border-box;
  box-shadow: 0 0 0 9999em rgba(0,0,0,0.5);
  overflow: hidden;
}

.reactEasyCrop_CropAreaGrid::before,
.reactEasyCrop_CropAreaGrid::after {
  content: '';
  position: absolute;
  box-sizing: border-box;
  border: 1px dashed rgba(0,232,122,0.3);
}

.reactEasyCrop_CropAreaGrid::before {
  top: 33.33%;
  left: 0;
  width: 100%;
  height: 33.33%;
  border-top: none;
  border-bottom: none;
}

.reactEasyCrop_CropAreaGrid::after {
  top: 0;
  left: 33.33%;
  width: 33.33%;
  height: 100%;
  border-left: none;
  border-right: none;
}
""")

# ═══════════════════════════════════════════
# public/index.html
# ═══════════════════════════════════════════
w(os.path.join(ROOT, "public", "index.html"), """<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <meta name="theme-color" content="#050A07" />
  <meta name="description" content="AI Editor Studio - Professional photo, video & audio editing powered by advanced AI" />
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <title>AI Editor Studio</title>
</head>
<body>
  <noscript>You need to enable JavaScript to run this app.</noscript>
  <div id="root"></div>
</body>
</html>
""")

# ═══════════════════════════════════════════
# package.json update
# ═══════════════════════════════════════════
import json
pkg_path = os.path.join(ROOT, "package.json")
if os.path.exists(pkg_path):
    with open(pkg_path, "r") as f:
        pkg = json.load(f)
else:
    pkg = {"name": "ai-editor-frontend", "version": "1.0.0", "private": True}

pkg["dependencies"] = {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "react-router-dom": "^6.20.0",
    "react-scripts": "5.0.1",
    "axios": "^1.6.0",
    "fabric": "^5.3.0",
    "react-easy-crop": "^5.0.4",
    "react-icons": "^4.12.0"
}
pkg["scripts"] = {
    "start": "react-scripts start",
    "build": "react-scripts build",
    "test": "react-scripts test",
    "eject": "react-scripts eject"
}
pkg["browserslist"] = {
    "production": [">0.2%", "not dead", "not op_mini all"],
    "development": ["last 1 chrome version", "last 1 firefox version", "last 1 safari version"]
}

with open(pkg_path, "w") as f:
    json.dump(pkg, f, indent=2)

# .env for frontend
w(os.path.join(ROOT, ".env"), """REACT_APP_API_URL=http://localhost:8000
VITE_API_URL=http://localhost:8000
""")

print("Frontend remaining files written: EditorPage, CSS, index.html, package.json updated.")
