import os

BASE = r"c:\Users\pc\Desktop\My_Project\ai-editor-website\frontend\src"

def w(path, content):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "w", encoding="utf-8") as f:
        f.write(content)

# ═══════════════════════════════════════════
# Editor components
# ═══════════════════════════════════════════

w(os.path.join(BASE, "components", "editor", "DragUpload.jsx"), """import { useState, useCallback } from "react";
import { useApp } from "../../context/AppContext";

export default function DragUpload({ onUpload }) {
  const { isUploading, uploadProgress } = useApp();
  const [isDragOver, setIsDragOver] = useState(false);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith("image/")) onUpload(file);
  }, [onUpload]);

  const handleDragOver = (e) => { e.preventDefault(); setIsDragOver(true); };
  const handleDragLeave = () => setIsDragOver(false);

  return (
    <div
      style={{...styles.dropzone, ...(isDragOver ? styles.dropActive : {})}}
      onDrop={handleDrop}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
    >
      <input
        type="file"
        accept="image/*"
        style={{ display: "none" }}
        id="file-upload"
        onChange={(e) => e.target.files[0] && onUpload(e.target.files[0])}
      />
      <label htmlFor="file-upload" style={{ cursor: "pointer", width: "100%", display: "flex", flexDirection: "column", alignItems: "center", gap: "12px" }}>
        <div style={styles.icon}>📂</div>
        <p style={styles.text}>
          {isUploading ? `Uploading... ${uploadProgress}%` : "Drop image here or click to upload"}
        </p>
        <p style={styles.sub}>JPG, PNG, WEBP, GIF (max 500MB)</p>
        {isUploading && (
          <div style={styles.progressBar}>
            <div style={{...styles.progressFill, width: `${uploadProgress}%`}} />
          </div>
        )}
      </label>
    </div>
  );
}

const styles = {
  dropzone: {
    border: "2px dashed var(--rim)", borderRadius: "var(--r-lg)", padding: "48px 32px",
    textAlign: "center", transition: "all 0.3s", background: "var(--surface2)",
    display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "12px",
    minHeight: "200px", cursor: "pointer"
  },
  dropActive: { borderColor: "var(--jade)", background: "rgba(0,232,122,0.05)" },
  icon: { fontSize: "44px", marginBottom: "4px" },
  text: { fontSize: "16px", color: "var(--txt)", fontWeight: "500" },
  sub: { fontSize: "12px", color: "var(--txt3)" },
  progressBar: { width: "200px", height: "4px", background: "var(--rim)", borderRadius: "2px", overflow: "hidden", marginTop: "8px" },
  progressFill: { height: "100%", background: "linear-gradient(90deg, var(--jade), var(--sky))", borderRadius: "2px", transition: "width 0.3s" },
};
""")

w(os.path.join(BASE, "components", "editor", "ImageCropper.jsx"), """import { useState, useCallback } from "react";
import Cropper from "react-easy-crop";

export default function ImageCropper({ image, onCropDone, onCancel }) {
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);

  const onCropComplete = useCallback((_, croppedAreaPixels) => {
    setCroppedAreaPixels(croppedAreaPixels);
  }, []);

  const handleDone = async () => {
    if (!croppedAreaPixels) return;
    try {
      const cropped = await getCroppedImg(image, croppedAreaPixels, rotation);
      onCropDone(cropped);
    } catch (e) {
      console.error("Crop failed", e);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.cropperWrapper}>
        <Cropper
          image={image}
          crop={crop}
          zoom={zoom}
          rotation={rotation}
          aspect={undefined}
          onCropChange={setCrop}
          onCropComplete={onCropComplete}
          onZoomChange={setZoom}
        />
      </div>
      <div style={styles.controls}>
        <div style={styles.row}>
          <label style={styles.label}>Zoom</label>
          <input type="range" min={1} max={3} step={0.1} value={zoom} onChange={(e) => setZoom(Number(e.target.value))} style={styles.slider} />
        </div>
        <div style={styles.row}>
          <label style={styles.label}>Rotate</label>
          <input type="range" min={0} max={360} step={1} value={rotation} onChange={(e) => setRotation(Number(e.target.value))} style={styles.slider} />
        </div>
        <div style={styles.btnRow}>
          <button style={styles.btnSecondary} onClick={onCancel}>Cancel</button>
          <button style={styles.btnPrimary} onClick={handleDone}>Apply Crop</button>
        </div>
      </div>
    </div>
  );
}

async function getCroppedImg(imageSrc, pixelCrop, rotation = 0) {
  const image = await createImage(imageSrc);
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  const maxSize = Math.max(image.width, image.height);
  const safeArea = 2 * ((maxSize / 2) * Math.sqrt(2));
  canvas.width = safeArea;
  canvas.height = safeArea;
  ctx.translate(safeArea / 2, safeArea / 2);
  ctx.rotate((rotation * Math.PI) / 180);
  ctx.translate(-safeArea / 2, -safeArea / 2);
  ctx.drawImage(image, safeArea / 2 - image.width * 0.5, safeArea / 2 - image.height * 0.5);
  const data = ctx.getImageData(0, 0, safeArea, safeArea);
  canvas.width = pixelCrop.width;
  canvas.height = pixelCrop.height;
  ctx.putImageData(data, Math.round(0 - safeArea / 2 + image.width * 0.5 - pixelCrop.x), Math.round(0 - safeArea / 2 + image.height * 0.5 - pixelCrop.y));
  return new Promise((resolve) => {
    canvas.toBlob((file) => resolve(URL.createObjectURL(file)), "image/png");
  });
}

function createImage(url) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.addEventListener("load", () => resolve(img));
    img.addEventListener("error", (err) => reject(err));
    img.src = url;
  });
}

const styles = {
  container: { display: "flex", flexDirection: "column", height: "100%", gap: "16px" },
  cropperWrapper: { position: "relative", flex: 1, minHeight: "400px", background: "var(--ink)", borderRadius: "var(--r-md)", overflow: "hidden" },
  controls: { display: "flex", flexDirection: "column", gap: "12px", padding: "16px", background: "var(--surface2)", borderRadius: "var(--r-md)", border: "1px solid var(--rim)" },
  row: { display: "flex", alignItems: "center", gap: "12px" },
  label: { fontSize: "12px", color: "var(--txt2)", width: "50px", fontWeight: "600" },
  slider: { flex: 1, accentColor: "var(--jade)" },
  btnRow: { display: "flex", gap: "10px", marginTop: "4px" },
  btnPrimary: { background: "linear-gradient(135deg, var(--jade), var(--sky))", color: "var(--ink)", border: "none", padding: "10px 20px", borderRadius: "10px", fontSize: "13px", fontWeight: "700", cursor: "pointer", fontFamily: "inherit" },
  btnSecondary: { background: "var(--ink2)", color: "var(--txt)", border: "1px solid var(--rim)", padding: "10px 20px", borderRadius: "10px", fontSize: "13px", fontWeight: "600", cursor: "pointer", fontFamily: "inherit" },
};
""")

w(os.path.join(BASE, "components", "editor", "EditorCanvas.jsx"), """import { useEffect, useRef, useState } from "react";
import { fabric } from "fabric";

export default function EditorCanvas({ imageSrc, onObjectSelect, activeTool, toolProps }) {
  const canvasRef = useRef(null);
  const fabricRef = useRef(null);
  const [canvasReady, setCanvasReady] = useState(false);

  useEffect(() => {
    if (!canvasRef.current) return;
    const canvas = new fabric.Canvas(canvasRef.current, {
      width: canvasRef.current.parentElement.clientWidth - 40,
      height: canvasRef.current.parentElement.clientHeight - 40,
      backgroundColor: "#0a1410",
    });
    fabricRef.current = canvas;
    setCanvasReady(true);

    canvas.on("selection:created", (e) => onObjectSelect?.(e.selected[0]));
    canvas.on("selection:updated", (e) => onObjectSelect?.(e.selected[0]));
    canvas.on("selection:cleared", () => onObjectSelect?.(null));

    const handleResize = () => {
      canvas.setWidth(canvasRef.current.parentElement.clientWidth - 40);
      canvas.setHeight(canvasRef.current.parentElement.clientHeight - 40);
      canvas.renderAll();
    };
    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
      canvas.dispose();
    };
  }, []);

  useEffect(() => {
    if (!imageSrc || !fabricRef.current) return;
    const canvas = fabricRef.current;
    fabric.Image.fromURL(imageSrc, (img) => {
      img.set({ selectable: true, hasControls: true, hasBorders: true });
      const scale = Math.min((canvas.width - 40) / img.width, (canvas.height - 40) / img.height, 1);
      img.scale(scale);
      img.center();
      canvas.add(img);
      canvas.sendToBack(img);
      canvas.renderAll();
    });
  }, [imageSrc]);

  useEffect(() => {
    if (!fabricRef.current || !activeTool) return;
    const canvas = fabricRef.current;

    if (activeTool === "text") {
      const text = new fabric.Text(toolProps.text || "Text", {
        left: 100, top: 100, fontSize: toolProps.fontSize || 40,
        fill: toolProps.color || "#ffffff", fontFamily: toolProps.fontFamily || "Inter",
        fontWeight: toolProps.bold ? "bold" : "normal", fontStyle: toolProps.italic ? "italic" : "normal",
      });
      canvas.add(text);
      canvas.setActiveObject(text);
      canvas.renderAll();
    }

    if (activeTool === "shape") {
      let shape;
      if (toolProps.shape === "rect") {
        shape = new fabric.Rect({ left: 100, top: 100, width: 100, height: 100, fill: toolProps.color || "rgba(0,232,122,0.3)", stroke: toolProps.stroke || "var(--jade)", strokeWidth: 2 });
      } else if (toolProps.shape === "circle") {
        shape = new fabric.Circle({ left: 100, top: 100, radius: 50, fill: toolProps.color || "rgba(0,232,122,0.3)", stroke: toolProps.stroke || "var(--jade)", strokeWidth: 2 });
      } else if (toolProps.shape === "triangle") {
        shape = new fabric.Triangle({ left: 100, top: 100, width: 100, height: 100, fill: toolProps.color || "rgba(0,232,122,0.3)", stroke: toolProps.stroke || "var(--jade)", strokeWidth: 2 });
      }
      if (shape) { canvas.add(shape); canvas.setActiveObject(shape); canvas.renderAll(); }
    }

    if (activeTool === "draw" && toolProps.isDrawing) {
      canvas.isDrawingMode = true;
      canvas.freeDrawingBrush.color = toolProps.color || "#ffffff";
      canvas.freeDrawingBrush.width = toolProps.width || 3;
    } else {
      canvas.isDrawingMode = false;
    }
  }, [activeTool, toolProps]);

  const applyFilter = (filterType, value) => {
    if (!fabricRef.current) return;
    const canvas = fabricRef.current;
    const active = canvas.getActiveObject() || canvas.getObjects().find(o => o.type === "image");
    if (!active || active.type !== "image") return;

    if (filterType === "brightness") {
      active.filters = [new fabric.Image.filters.Brightness({ brightness: value / 100 })];
    } else if (filterType === "contrast") {
      active.filters = [new fabric.Image.filters.Contrast({ contrast: value })];
    } else if (filterType === "saturation") {
      active.filters = [new fabric.Image.filters.Saturation({ saturation: value / 100 })]];
    } else if (filterType === "blur") {
      active.filters = [new fabric.Image.filters.Blur({ blur: value / 50 })];
    } else if (filterType === "grayscale") {
      active.filters = value > 0 ? [new fabric.Image.filters.Grayscale()] : [];
    }
    active.applyFilters();
    canvas.renderAll();
  };

  const exportImage = (format = "png") => {
    if (!fabricRef.current) return null;
    return fabricRef.current.toDataURL({ format, quality: 0.95 });
  };

  const undo = () => {
    if (!fabricRef.current) return;
    const objects = fabricRef.current.getObjects();
    if (objects.length > 0) {
      const last = objects[objects.length - 1];
      last._removed = true;
      fabricRef.current.remove(last);
      fabricRef.current.renderAll();
    }
  };

  const getObjects = () => fabricRef.current ? fabricRef.current.getObjects() : [];

  return (
    <div style={styles.wrapper}>
      <div style={styles.canvasContainer}>
        <canvas ref={canvasRef} style={styles.canvas} />
      </div>
    </div>
  );
}

const styles = {
  wrapper: { flex: 1, display: "flex", flexDirection: "column", padding: "20px", overflow: "hidden" },
  canvasContainer: { flex: 1, background: "var(--ink)", borderRadius: "var(--r-lg)", border: "1px solid var(--rim)", display: "flex", alignItems: "center", justifyContent: "center", padding: "20px", overflow: "hidden" },
  canvas: { borderRadius: "var(--r-md)" },
};

export { EditorCanvas };
""")

w(os.path.join(BASE, "components", "editor", "Toolbar.jsx"), """export default function Toolbar({ activeTool, onToolChange, onAction }) {
  const tools = [
    { id: "select", icon: "\\u2611", label: "Select" },
    { id: "crop", icon: "\\u2702", label: "Crop" },
    { id: "text", icon: "T", label: "Text" },
    { id: "draw", icon: "\\u270f", label: "Draw" },
    { id: "shape", icon: "\\u2b21", label: "Shape" },
    { id: "filter", icon: "\\u2726", label: "Filter" },
  ];

  const actions = [
    { id: "undo", icon: "\\u21b6", label: "Undo" },
    { id: "redo", icon: "\\u21b7", label: "Redo" },
    { id: "export", icon: "\\ud83d\\udce4", label: "Export" },
  ];

  return (
    <div style={styles.bar}>
      <div style={styles.group}>
        {tools.map(t => (
          <button
            key={t.id}
            style={{...styles.btn, ...(activeTool === t.id ? styles.btnActive : {})}}
            onClick={() => onToolChange(t.id)}
            title={t.label}
          >
            <span style={styles.icon}>{t.icon}</span>
            <span style={styles.label}>{t.label}</span>
          </button>
        ))}
      </div>
      <div style={styles.divider} />
      <div style={styles.group}>
        {actions.map(a => (
          <button key={a.id} style={styles.btn} onClick={() => onAction(a.id)} title={a.label}>
            <span style={styles.icon}>{a.icon}</span>
            <span style={styles.label}>{a.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

const styles = {
  bar: { display: "flex", alignItems: "center", gap: "4px", padding: "8px 12px", background: "var(--surface2)", borderBottom: "1px solid var(--rim)", overflowX: "auto" },
  group: { display: "flex", gap: "2px" },
  btn: { display: "flex", alignItems: "center", gap: "6px", padding: "8px 12px", borderRadius: "8px", background: "transparent", border: "none", color: "var(--txt2)", fontSize: "12px", fontWeight: "600", cursor: "pointer", fontFamily: "inherit", transition: "all 0.2s", whiteSpace: "nowrap" },
  btnActive: { background: "rgba(0,232,122,0.08)", color: "var(--jade)" },
  icon: { fontSize: "14px" },
  label: { fontSize: "11px" },
  divider: { width: "1px", height: "20px", background: "var(--rim)", margin: "0 4px" },
};
""")

w(os.path.join(BASE, "components", "editor", "FiltersPanel.jsx"), """import { useState } from "react";

export default function FiltersPanel({ onApply }) {
  const [filters, setFilters] = useState({
    brightness: 0,
    contrast: 0,
    saturation: 0,
    blur: 0,
    grayscale: 0,
  });

  const handleChange = (key, value) => {
    const updated = { ...filters, [key]: Number(value) };
    setFilters(updated);
    onApply?.(key, updated[key]);
  };

  const filtersList = [
    { key: "brightness", label: "Brightness", min: -100, max: 100 },
    { key: "contrast", label: "Contrast", min: -100, max: 100 },
    { key: "saturation", label: "Saturation", min: -100, max: 100 },
    { key: "blur", label: "Blur", min: 0, max: 50 },
    { key: "grayscale", label: "Grayscale", min: 0, max: 100 },
  ];

  return (
    <div style={styles.panel}>
      <div style={styles.title}>Filters</div>
      {filtersList.map(f => (
        <div key={f.key} style={styles.row}>
          <div style={styles.labelRow}>
            <span style={styles.label}>{f.label}</span>
            <span style={styles.value}>{filters[f.key]}</span>
          </div>
          <input
            type="range"
            min={f.min}
            max={f.max}
            value={filters[f.key]}
            onChange={(e) => handleChange(f.key, e.target.value)}
            style={styles.slider}
          />
        </div>
      ))}
      <button style={styles.resetBtn} onClick={() => {
        const reset = { brightness: 0, contrast: 0, saturation: 0, blur: 0, grayscale: 0 };
        setFilters(reset);
        Object.entries(reset).forEach(([k, v]) => onApply?.(k, v));
      }}>
        Reset All
      </button>
    </div>
  );
}

const styles = {
  panel: { width: "260px", borderLeft: "1px solid var(--rim)", padding: "16px", background: "var(--surface)", display: "flex", flexDirection: "column", gap: "14px", overflowY: "auto" },
  title: { fontSize: "12px", fontWeight: "700", color: "var(--txt3)", textTransform: "uppercase", letterSpacing: "0.1em" },
  row: { display: "flex", flexDirection: "column", gap: "6px" },
  labelRow: { display: "flex", justifyContent: "space-between", fontSize: "11px", color: "var(--txt2)" },
  label: { fontWeight: "500" },
  value: { color: "var(--jade)", fontWeight: "700" },
  slider: { width: "100%", accentColor: "var(--jade)", height: "3px" },
  resetBtn: { marginTop: "8px", padding: "8px", borderRadius: "8px", background: "var(--ink2)", border: "1px solid var(--rim)", color: "var(--txt2)", fontSize: "11px", fontWeight: "600", cursor: "pointer", fontFamily: "inherit" },
};
""")

w(os.path.join(BASE, "components", "editor", "TextTool.jsx"), """import { useState } from "react";

export default function TextTool({ onAdd }) {
  const [text, setText] = useState("Hello World");
  const [fontSize, setFontSize] = useState(40);
  const [color, setColor] = useState("#ffffff");
  const [fontFamily, setFontFamily] = useState("Inter");
  const [bold, setBold] = useState(false);
  const [italic, setItalic] = useState(false);

  return (
    <div style={styles.panel}>
      <div style={styles.title}>Text Tool</div>
      <input style={styles.input} value={text} onChange={(e) => setText(e.target.value)} placeholder="Enter text..." />
      <div style={styles.row}>
        <label style={styles.label}>Size</label>
        <input type="range" min={12} max={120} value={fontSize} onChange={(e) => setFontSize(Number(e.target.value))} style={styles.slider} />
        <span style={styles.val}>{fontSize}px</span>
      </div>
      <div style={styles.row}>
        <label style={styles.label}>Color</label>
        <input type="color" value={color} onChange={(e) => setColor(e.target.value)} style={styles.colorPicker} />
      </div>
      <div style={styles.row}>
        <label style={styles.label}>Font</label>
        <select style={styles.select} value={fontFamily} onChange={(e) => setFontFamily(e.target.value)}>
          <option>Inter</option>
          <option>Arial</option>
          <option>Georgia</option>
          <option>Courier New</option>
        </select>
      </div>
      <div style={styles.row}>
        <button style={{...styles.toggle, ...(bold ? styles.toggleOn : {})}} onClick={() => setBold(!bold)}>B</button>
        <button style={{...styles.toggle, ...(italic ? styles.toggleOn : {})}} onClick={() => setItalic(!italic)}>I</button>
      </div>
      <button style={styles.addBtn} onClick={() => onAdd({ text, fontSize, color, fontFamily, bold, italic })}>
        Add Text
      </button>
    </div>
  );
}

const styles = {
  panel: { width: "260px", borderLeft: "1px solid var(--rim)", padding: "16px", background: "var(--surface)", display: "flex", flexDirection: "column", gap: "12px", overflowY: "auto" },
  title: { fontSize: "12px", fontWeight: "700", color: "var(--txt3)", textTransform: "uppercase", letterSpacing: "0.1em" },
  input: { background: "var(--ink2)", border: "1px solid var(--rim)", borderRadius: "8px", padding: "8px 10px", color: "var(--txt)", fontSize: "13px", fontFamily: "inherit", outline: "none" },
  row: { display: "flex", alignItems: "center", gap: "8px" },
  label: { fontSize: "11px", color: "var(--txt2)", width: "40px", fontWeight: "500" },
  slider: { flex: 1, accentColor: "var(--jade)" },
  val: { fontSize: "11px", color: "var(--jade)", width: "40px", textAlign: "right", fontWeight: "600" },
  colorPicker: { width: "36px", height: "28px", border: "none", borderRadius: "6px", cursor: "pointer", background: "none" },
  select: { flex: 1, background: "var(--ink2)", border: "1px solid var(--rim)", borderRadius: "8px", padding: "6px", color: "var(--txt)", fontSize: "12px", fontFamily: "inherit" },
  toggle: { width: "32px", height: "28px", borderRadius: "6px", background: "var(--ink2)", border: "1px solid var(--rim)", color: "var(--txt2)", fontWeight: "700", cursor: "pointer", fontFamily: "inherit", fontSize: "12px" },
  toggleOn: { background: "var(--jade)", color: "var(--ink)", borderColor: "var(--jade)" },
  addBtn: { marginTop: "4px", padding: "10px", borderRadius: "10px", background: "linear-gradient(135deg, var(--jade), var(--sky))", color: "var(--ink)", border: "none", fontSize: "12px", fontWeight: "700", cursor: "pointer", fontFamily: "inherit" },
};
""")

w(os.path.join(BASE, "components", "editor", "DrawTool.jsx"), """import { useState } from "react";

export default function DrawTool({ onUpdate }) {
  const [color, setColor] = useState("#ffffff");
  const [width, setWidth] = useState(3);
  const [mode, setMode] = useState("pencil"); // pencil, brush, eraser

  return (
    <div style={styles.panel}>
      <div style={styles.title}>Draw Tool</div>
      <div style={styles.modes}>
        {["pencil", "brush", "eraser"].map(m => (
          <button key={m} style={{...styles.modeBtn, ...(mode === m ? styles.modeActive : {})}} onClick={() => { setMode(m); onUpdate?.({ mode: m, color, width, isDrawing: true }); }}>
            {m.charAt(0).toUpperCase() + m.slice(1)}
          </button>
        ))}
      </div>
      <div style={styles.row}>
        <label style={styles.label}>Color</label>
        <input type="color" value={color} onChange={(e) => { setColor(e.target.value); onUpdate?.({ mode, color: e.target.value, width, isDrawing: true }); }} style={styles.colorPicker} />
      </div>
      <div style={styles.row}>
        <label style={styles.label}>Width</label>
        <input type="range" min={1} max={50} value={width} onChange={(e) => { setWidth(Number(e.target.value)); onUpdate?.({ mode, color, width: Number(e.target.value), isDrawing: true }); }} style={styles.slider} />
        <span style={styles.val}>{width}px</span>
      </div>
      <button style={styles.doneBtn} onClick={() => onUpdate?.({ mode, color, width, isDrawing: false })}>
        Done Drawing
      </button>
    </div>
  );
}

const styles = {
  panel: { width: "260px", borderLeft: "1px solid var(--rim)", padding: "16px", background: "var(--surface)", display: "flex", flexDirection: "column", gap: "12px", overflowY: "auto" },
  title: { fontSize: "12px", fontWeight: "700", color: "var(--txt3)", textTransform: "uppercase", letterSpacing: "0.1em" },
  modes: { display: "flex", gap: "4px" },
  modeBtn: { flex: 1, padding: "8px", borderRadius: "8px", background: "var(--ink2)", border: "1px solid var(--rim)", color: "var(--txt2)", fontSize: "11px", fontWeight: "600", cursor: "pointer", fontFamily: "inherit" },
  modeActive: { background: "var(--jade)", color: "var(--ink)", borderColor: "var(--jade)" },
  row: { display: "flex", alignItems: "center", gap: "8px" },
  label: { fontSize: "11px", color: "var(--txt2)", width: "40px", fontWeight: "500" },
  colorPicker: { width: "36px", height: "28px", border: "none", borderRadius: "6px", cursor: "pointer", background: "none" },
  slider: { flex: 1, accentColor: "var(--jade)" },
  val: { fontSize: "11px", color: "var(--jade)", width: "40px", textAlign: "right", fontWeight: "600" },
  doneBtn: { marginTop: "4px", padding: "10px", borderRadius: "10px", background: "var(--ink2)", color: "var(--txt)", border: "1px solid var(--rim)", fontSize: "12px", fontWeight: "600", cursor: "pointer", fontFamily: "inherit" },
};
""")

w(os.path.join(BASE, "components", "editor", "LayersPanel.jsx"), """export default function LayersPanel({ layers, onSelect, onReorder, onDelete }) {
  return (
    <div style={styles.panel}>
      <div style={styles.title}>Layers</div>
      <div style={styles.list}>
        {layers.length === 0 && <div style={styles.empty}>No objects yet</div>}
        {layers.map((layer, i) => (
          <div key={layer.id || i} style={styles.item} onClick={() => onSelect?.(layer)}>
            <span style={styles.num}>{String(layers.length - i).padStart(2, "0")}</span>
            <span style={styles.name}>{layer.type || "Object"} {i + 1}</span>
            <div style={styles.actions}>
              <button style={styles.miniBtn} onClick={(e) => { e.stopPropagation(); onReorder?.(i, i - 1); }} disabled={i === 0}>↑</button>
              <button style={styles.miniBtn} onClick={(e) => { e.stopPropagation(); onReorder?.(i, i + 1); }} disabled={i === layers.length - 1}>↓</button>
              <button style={{...styles.miniBtn, color: "#FF5C38"}} onClick={(e) => { e.stopPropagation(); onDelete?.(layer); }}>×</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

const styles = {
  panel: { width: "260px", borderLeft: "1px solid var(--rim)", padding: "16px", background: "var(--surface)", display: "flex", flexDirection: "column", gap: "12px", overflowY: "auto" },
  title: { fontSize: "12px", fontWeight: "700", color: "var(--txt3)", textTransform: "uppercase", letterSpacing: "0.1em" },
  list: { display: "flex", flexDirection: "column", gap: "4px" },
  empty: { fontSize: "12px", color: "var(--txt3)", fontStyle: "italic", padding: "12px 0", textAlign: "center" },
  item: { display: "flex", alignItems: "center", gap: "8px", padding: "8px 10px", background: "var(--ink2)", borderRadius: "8px", fontSize: "12px", color: "var(--txt2)", cursor: "pointer", transition: "all 0.2s" },
  num: { fontSize: "10px", color: "var(--txt3)", fontWeight: "700", width: "20px" },
  name: { flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" },
  actions: { display: "flex", gap: "2px" },
  miniBtn: { width: "24px", height: "24px", borderRadius: "4px", background: "transparent", border: "none", color: "var(--txt2)", fontSize: "12px", cursor: "pointer", fontFamily: "inherit", display: "flex", alignItems: "center", justifyContent: "center" },
};
""")

w(os.path.join(BASE, "components", "editor", "ExportTool.jsx"), """import { useState } from "react";

export default function ExportTool({ onExport }) {
  const [format, setFormat] = useState("png");
  const [quality, setQuality] = useState(0.95);

  return (
    <div style={styles.panel}>
      <div style={styles.title}>Export</div>
      <div style={styles.row}>
        <label style={styles.label}>Format</label>
        <div style={styles.formatRow}>
          {["png", "jpg", "webp"].map(f => (
            <button key={f} style={{...styles.formatBtn, ...(format === f ? styles.formatActive : {})}} onClick={() => setFormat(f)}>
              {f.toUpperCase()}
            </button>
          ))}
        </div>
      </div>
      {format !== "png" && (
        <div style={styles.row}>
          <label style={styles.label}>Quality</label>
          <input type="range" min={0.1} max={1} step={0.05} value={quality} onChange={(e) => setQuality(Number(e.target.value))} style={styles.slider} />
          <span style={styles.val}>{Math.round(quality * 100)}%</span>
        </div>
      )}
      <button style={styles.exportBtn} onClick={() => onExport?.({ format, quality })}>
        Download Image
      </button>
    </div>
  );
}

const styles = {
  panel: { width: "260px", borderLeft: "1px solid var(--rim)", padding: "16px", background: "var(--surface)", display: "flex", flexDirection: "column", gap: "12px", overflowY: "auto" },
  title: { fontSize: "12px", fontWeight: "700", color: "var(--txt3)", textTransform: "uppercase", letterSpacing: "0.1em" },
  row: { display: "flex", alignItems: "center", gap: "8px" },
  label: { fontSize: "11px", color: "var(--txt2)", width: "50px", fontWeight: "500" },
  formatRow: { display: "flex", gap: "4px", flex: 1 },
  formatBtn: { flex: 1, padding: "6px", borderRadius: "6px", background: "var(--ink2)", border: "1px solid var(--rim)", color: "var(--txt2)", fontSize: "11px", fontWeight: "600", cursor: "pointer", fontFamily: "inherit" },
  formatActive: { background: "var(--jade)", color: "var(--ink)", borderColor: "var(--jade)" },
  slider: { flex: 1, accentColor: "var(--jade)" },
  val: { fontSize: "11px", color: "var(--jade)", width: "36px", textAlign: "right", fontWeight: "600" },
  exportBtn: { marginTop: "8px", padding: "12px", borderRadius: "10px", background: "linear-gradient(135deg, var(--jade), var(--sky))", color: "var(--ink)", border: "none", fontSize: "13px", fontWeight: "700", cursor: "pointer", fontFamily: "inherit" },
};
""")

print("Editor components written.")
