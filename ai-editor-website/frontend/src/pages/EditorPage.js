import { useState, useRef, useCallback, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useApp } from "../context/AppContext";
import useUpload from "../hooks/useUpload";

// Editor Components
import DragUpload from "../components/editor/DragUpload";
import ImageCropper from "../components/editor/ImageCropper";
import EditorCanvas from "../components/editor/EditorCanvas";
import Toolbar from "../components/editor/Toolbar";
import FiltersPanel from "../components/editor/FiltersPanel";
import TextTool from "../components/editor/TextTool";
import DrawTool from "../components/editor/DrawTool";
import LayersPanel from "../components/editor/LayersPanel";
import ExportTool from "../components/editor/ExportTool";

// Services
import { processMedia } from "../services/processService";
import { createProject, getProjects } from "../services/editorService";

// ─── Stage progress indicator ──────────────────────────────────────────────
const STAGES = ["upload", "crop", "edit"];

function StageIndicator({ stage }) {
  const idx = STAGES.indexOf(stage);
  return (
    <div style={stageStyles.wrap}>
      {STAGES.map((s, i) => (
        <div key={s} style={stageStyles.item}>
          <div style={{
            ...stageStyles.dot,
            ...(i < idx ? stageStyles.dotDone : {}),
            ...(i === idx ? stageStyles.dotActive : {}),
          }}>
            {i < idx ? "✓" : i + 1}
          </div>
          <span style={{
            ...stageStyles.dotLabel,
            ...(i === idx ? stageStyles.dotLabelActive : {}),
          }}>
            {s.charAt(0).toUpperCase() + s.slice(1)}
          </span>
          {i < STAGES.length - 1 && (
            <div style={{
              ...stageStyles.line,
              ...(i < idx ? stageStyles.lineDone : {}),
            }} />
          )}
        </div>
      ))}
    </div>
  );
}

const stageStyles = {
  wrap: {
    display: "flex",
    alignItems: "center",
    gap: "0",
  },
  item: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
  },
  dot: {
    width: "22px",
    height: "22px",
    borderRadius: "50%",
    background: "var(--surface3)",
    border: "1px solid var(--rim2)",
    color: "var(--txt3)",
    fontSize: "10px",
    fontWeight: "700",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
    transition: "all 0.2s",
  },
  dotActive: {
    background: "var(--jade)",
    border: "1px solid var(--jade)",
    color: "var(--ink)",
    boxShadow: "0 0 12px rgba(0,232,122,0.4)",
  },
  dotDone: {
    background: "var(--jade-ghost)",
    border: "1px solid var(--jade)",
    color: "var(--jade)",
  },
  dotLabel: {
    fontSize: "11px",
    fontWeight: "600",
    color: "var(--txt3)",
    letterSpacing: "0.02em",
  },
  dotLabelActive: {
    color: "var(--txt)",
  },
  line: {
    width: "28px",
    height: "1px",
    background: "var(--rim2)",
    margin: "0 4px",
    transition: "background 0.2s",
  },
  lineDone: {
    background: "var(--jade)",
  },
};

// ─── Main EditorPage ───────────────────────────────────────────────────────
export default function EditorPage() {
  const { addNotification } = useApp();
  const { upload } = useUpload();

  // ── Stage & image state ──
  const [stage, setStage] = useState("upload");
  const [originalImage, setOriginalImage] = useState(null);
  const [originalImageUrl, setOriginalImageUrl] = useState("");
  const [croppedImageUrl, setCroppedImageUrl] = useState("");
  const [currentImageUrl, setCurrentImageUrl] = useState("");

  // ── Canvas state ──
  const canvasRef = useRef(null);
  const [activeTool, setActiveTool] = useState("select");
  const [activePanel, setActivePanel] = useState(null);
  const [canvasLayers, setCanvasLayers] = useState([]);
  const [zoom, setZoom] = useState(1);
  const [canUndo, setCanUndo] = useState(false);
  const [canRedo, setCanRedo] = useState(false);
  const [toolProps, setToolProps] = useState({});

  // ── Processing ──
  const [processing, setProcessing] = useState(false);

  // ── Poll canvas capabilities ──────────────────────────────────────────────
  useEffect(() => {
    if (stage !== "edit") return;
    const timer = setInterval(() => {
      const c = canvasRef.current;
      if (c) {
        setCanUndo(!!c.canUndo?.());
        setCanRedo(!!c.canRedo?.());
        setZoom(c.getZoom?.() || 1);
      }
    }, 500);
    return () => clearInterval(timer);
  }, [stage]);

  // ── Upload handler ────────────────────────────────────────────────────────
  const handleUpload = useCallback(async (file) => {
    try {
      await upload(file).catch(() => {}); // best-effort backend upload
      const url = URL.createObjectURL(file);
      setOriginalImage(file);
      setOriginalImageUrl(url);
      setCurrentImageUrl(url);
      setStage("crop");
      addNotification("Image ready — crop it to your liking", "success");
    } catch {
      addNotification("Upload failed", "error");
    }
  }, [upload, addNotification]);

  // ── Crop handler ──────────────────────────────────────────────────────────
  const handleCropDone = useCallback((croppedUrl) => {
    setCroppedImageUrl(croppedUrl);
    setCurrentImageUrl(croppedUrl);
    setStage("edit");
    setActiveTool("select");
    setActivePanel(null);
    addNotification("Crop applied — start editing!", "success");
  }, [addNotification]);

  // ── Tool change ───────────────────────────────────────────────────────────
  const handleToolChange = useCallback((toolId) => {
    setActiveTool(toolId);

    // Shapes → add shape on canvas and stay in select
    if (["rect", "circle", "triangle", "line"].includes(toolId)) {
      canvasRef.current?.addShape(toolId);
      setActiveTool("select");
      return;
    }

    // Text → trigger text add with current toolProps
    if (toolId === "text") {
      canvasRef.current?.addTextObject(toolProps);
      setActiveTool("select");
      return;
    }

    // Draw → enable drawing mode
    if (toolId === "draw") {
      canvasRef.current?.setDrawMode(true, toolProps);
    } else {
      canvasRef.current?.setDrawMode(false);
    }
  }, [toolProps]);

  // ── Panel toggle ──────────────────────────────────────────────────────────
  const handlePanelToggle = useCallback((panelId) => {
    setActivePanel(prev => prev === panelId ? null : panelId);
    // If opening text panel, switch to select tool
    if (panelId === "text") setActiveTool("select");
  }, []);

  // ── Toolbar actions ───────────────────────────────────────────────────────
  const handleAction = useCallback((actionId) => {
    const c = canvasRef.current;
    if (!c) return;
    switch (actionId) {
      case "undo": c.undo(); break;
      case "redo": c.redo(); break;
      case "delete": c.deleteSelected(); break;
      case "flipH": c.flipH(); break;
      case "flipV": c.flipV(); break;
      case "zoomIn": c.zoomIn(); break;
      case "zoomOut": c.zoomOut(); break;
      case "zoomReset": c.zoomReset(); break;
      default: break;
    }
  }, []);

  // ── Filter apply ──────────────────────────────────────────────────────────
  const handleFilterApply = useCallback((type, value) => {
    canvasRef.current?.applyFilter(type, value);
  }, []);

  // ── Text add ──────────────────────────────────────────────────────────────
  const handleTextAdd = useCallback((props) => {
    setToolProps(props);
    canvasRef.current?.addTextObject(props);
    addNotification("Text added — double-click on canvas to edit", "info");
  }, [addNotification]);

  // ── Draw update ───────────────────────────────────────────────────────────
  const handleDrawUpdate = useCallback((props) => {
    setToolProps(props);
    canvasRef.current?.setDrawMode(activeTool === "draw", props);
  }, [activeTool]);

  // ── Layer ops ─────────────────────────────────────────────────────────────
  const handleLayerVisibility = useCallback((layer) => {
    canvasRef.current?.setObjectVisibility(layer.object, !layer.visible);
    setCanvasLayers(prev =>
      prev.map(l => l.id === layer.id ? { ...l, visible: !l.visible } : l)
    );
  }, []);

  const handleLayerLock = useCallback((layer) => {
    canvasRef.current?.setObjectLock(layer.object, !layer.locked);
    setCanvasLayers(prev =>
      prev.map(l => l.id === layer.id ? { ...l, locked: !l.locked } : l)
    );
  }, []);

  const handleLayerDelete = useCallback((layer) => {
    const c = canvasRef.current;
    if (!c) return;
    const objects = c.getObjects();
    const target = objects.find(o => o === layer.object);
    if (target) {
      // Using canvas directly
      import("fabric").then(m => {
        const fabric = m.fabric || m.default || m;
        // access underlying canvas
      });
      // Fallback: delete selected
      c.deleteSelected();
    }
  }, []);

  // ── Export ────────────────────────────────────────────────────────────────
  const handleExport = useCallback(({ format, quality, scale, filename }) => {
    const dataUrl = canvasRef.current?.exportImage(format, quality);
    if (!dataUrl) {
      const a = document.createElement("a");
      a.href = currentImageUrl || originalImageUrl;
      a.download = `${filename || "edited-image"}.${format}`;
      a.click();
    } else {
      const a = document.createElement("a");
      a.href = dataUrl;
      a.download = `${filename || "edited-image"}.${format}`;
      a.click();
    }
    addNotification(`Image exported as ${format.toUpperCase()}`, "success");
  }, [currentImageUrl, originalImageUrl, addNotification]);

  // ── AI processing ─────────────────────────────────────────────────────────
  const handleAIProcess = useCallback(async (action) => {
    if (!originalImage) return;
    setProcessing(true);
    try {
      await processMedia({ file: originalImage.name, action });
      addNotification(`AI ${action} queued`, "info");
    } catch {
      addNotification("AI processing failed", "error");
    } finally {
      setProcessing(false);
    }
  }, [originalImage, addNotification]);

  // ── Right panel renderer ──────────────────────────────────────────────────
  const renderRightPanel = () => {
    switch (activePanel) {
      case "filter":
        return <FiltersPanel onApply={handleFilterApply} />;
      case "text":
        return <TextTool onAdd={handleTextAdd} />;
      case "draw":
        return <DrawTool onUpdate={handleDrawUpdate} />;
      case "layers":
        return (
          <LayersPanel
            layers={canvasLayers}
            onVisibilityToggle={handleLayerVisibility}
            onLockToggle={handleLayerLock}
            onDelete={handleLayerDelete}
            onSelect={(layer) => {
              // Select the object on canvas
              const c = canvasRef.current;
              if (c && layer.object) {
                // Attempt selection via fabric
              }
            }}
          />
        );
      case "export":
        return <ExportTool onExport={handleExport} />;
      default:
        return null;
    }
  };

  return (
    <div style={styles.page}>
      {/* ── Top Bar ── */}
      <div style={styles.topbar}>
        <div style={styles.topLeft}>
          <StageIndicator stage={stage} />
          {processing && (
            <span style={styles.processingBadge}>
              <span style={styles.processingDot} />
              AI Processing…
            </span>
          )}
        </div>

        <div style={styles.topCenter}>
          {originalImage && (
            <span style={styles.filename} title={originalImage.name}>
              {originalImage.name}
            </span>
          )}
        </div>

        <div style={styles.topRight}>
          {stage === "edit" && (
            <>
              <button
                style={styles.aiBtn}
                disabled={processing}
                onClick={() => handleAIProcess("enhance")}
              >
                ✦ Enhance
              </button>
              <button
                style={styles.aiBtn}
                disabled={processing}
                onClick={() => handleAIProcess("remove background")}
              >
                ✦ Remove BG
              </button>
            </>
          )}
          {stage !== "upload" && (
            <button
              style={styles.backBtn}
              onClick={() => {
                if (stage === "edit") setStage("crop");
                else if (stage === "crop") { setStage("upload"); setOriginalImageUrl(""); }
              }}
            >
              ← Back
            </button>
          )}
        </div>
      </div>

      {/* ── Main Layout ── */}
      <div style={styles.layout}>
        {/* ── Upload stage ── */}
        {stage === "upload" && (
          <DragUpload onUpload={handleUpload} />
        )}

        {/* ── Crop stage ── */}
        {stage === "crop" && originalImageUrl && (
          <ImageCropper
            image={originalImageUrl}
            onCropDone={handleCropDone}
            onCancel={() => { setStage("upload"); setOriginalImageUrl(""); }}
          />
        )}

        {/* ── Edit stage ── */}
        {stage === "edit" && currentImageUrl && (
          <>
            {/* Canvas + Toolbar column */}
            <div style={styles.editorCol}>
              <Toolbar
                activeTool={activeTool}
                activePanel={activePanel}
                onToolChange={handleToolChange}
                onAction={handleAction}
                onPanelToggle={handlePanelToggle}
                canUndo={canUndo}
                canRedo={canRedo}
                zoom={zoom}
              />
              <div style={styles.canvasArea}>
                <EditorCanvas
                  ref={canvasRef}
                  imageSrc={currentImageUrl}
                  activeTool={activeTool}
                  toolProps={toolProps}
                  onObjectSelect={(obj) => {
                    // Could update inspector panel here
                  }}
                  onLayersChange={setCanvasLayers}
                />
              </div>
            </div>

            {/* Right panel */}
            {activePanel && (
              <div style={styles.rightPanel}>
                {renderRightPanel()}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────
const styles = {
  page: {
    display: "flex",
    flexDirection: "column",
    height: "100vh",
    paddingTop: "60px", // navbar height
    background: "var(--ink)",
    overflow: "hidden",
  },
  topbar: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "10px 20px",
    borderBottom: "1px solid var(--rim)",
    background: "var(--surface2)",
    flexShrink: 0,
    gap: "16px",
    minHeight: "52px",
  },
  topLeft: {
    display: "flex",
    alignItems: "center",
    gap: "14px",
    flex: "1",
  },
  topCenter: {
    flex: "1",
    textAlign: "center",
    overflow: "hidden",
  },
  topRight: {
    display: "flex",
    gap: "8px",
    alignItems: "center",
    flex: "1",
    justifyContent: "flex-end",
  },
  filename: {
    fontSize: "12px",
    color: "var(--txt3)",
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
    maxWidth: "200px",
    display: "inline-block",
  },
  processingBadge: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
    fontSize: "11px",
    color: "var(--sky)",
    background: "rgba(56,196,255,0.08)",
    border: "1px solid rgba(56,196,255,0.2)",
    padding: "4px 10px",
    borderRadius: "100px",
  },
  processingDot: {
    width: "6px",
    height: "6px",
    borderRadius: "50%",
    background: "var(--sky)",
    animation: "pulse 1.5s infinite",
    flexShrink: 0,
  },
  aiBtn: {
    background: "linear-gradient(135deg, var(--jade), var(--sky))",
    color: "var(--ink)",
    border: "none",
    padding: "7px 14px",
    borderRadius: "8px",
    fontSize: "11px",
    fontWeight: "700",
    cursor: "pointer",
    fontFamily: "inherit",
    transition: "opacity 0.15s",
    letterSpacing: "0.01em",
  },
  backBtn: {
    background: "transparent",
    border: "1px solid var(--rim2)",
    color: "var(--txt2)",
    padding: "7px 14px",
    borderRadius: "8px",
    fontSize: "11px",
    fontWeight: "600",
    cursor: "pointer",
    fontFamily: "inherit",
  },
  layout: {
    flex: 1,
    display: "flex",
    overflow: "hidden",
    minHeight: 0,
  },
  editorCol: {
    flex: 1,
    display: "flex",
    flexDirection: "column",
    overflow: "hidden",
    minWidth: 0,
  },
  canvasArea: {
    flex: 1,
    padding: "12px",
    overflow: "hidden",
    display: "flex",
  },
  rightPanel: {
    display: "flex",
    flexDirection: "column",
    height: "100%",
    overflow: "hidden",
    flexShrink: 0,
  },
};
