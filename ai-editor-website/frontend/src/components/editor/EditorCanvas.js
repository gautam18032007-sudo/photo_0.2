import { useEffect, useRef, useImperativeHandle, forwardRef, useCallback } from "react";

const HISTORY_LIMIT = 50;

const EditorCanvas = forwardRef(function EditorCanvas(
  { imageSrc, activeTool, toolProps, onObjectSelect, onLayersChange },
  ref
) {
  const canvasElRef = useRef(null);
  const fabricRef = useRef(null);
  const historyRef = useRef([]);
  const historyIdxRef = useRef(-1);
  const isRestoringRef = useRef(false);
  const containerRef = useRef(null);
  const debTimerRef = useRef(null);

  // ─── Save snapshot to history ─────────────────────────────────────────────
  const saveSnapshot = useCallback((canvas) => {
    if (isRestoringRef.current || !canvas) return;
    const json = JSON.stringify(canvas.toJSON(["name", "id"]));
    const hist = historyRef.current;
    const idx = historyIdxRef.current;
    hist.splice(idx + 1);           // discard forward history
    hist.push(json);
    if (hist.length > HISTORY_LIMIT) hist.shift();
    historyIdxRef.current = hist.length - 1;
  }, []);

  const debouncedSave = useCallback((canvas) => {
    clearTimeout(debTimerRef.current);
    debTimerRef.current = setTimeout(() => saveSnapshot(canvas), 400);
  }, [saveSnapshot]);

  // ─── Notify parent of layer list ──────────────────────────────────────────
  const notifyLayers = useCallback((canvas) => {
    const layers = canvas.getObjects()
      .filter(o => o.name !== "background-image")
      .map((o, i) => ({
        id: o.id || `obj-${i}`,
        type: o.type,
        name: o.name || o.type || `Layer ${i + 1}`,
        visible: o.visible !== false,
        locked: !o.selectable,
        object: o,
      }))
      .reverse();
    onLayersChange?.(layers);
  }, [onLayersChange]);

  // ─── Add text helper ──────────────────────────────────────────────────────
  const addText = useCallback(async (canvas, props = {}) => {
    if (!canvas) return;
    const { fabric } = await import("fabric");
    const text = new fabric.IText(props.text || "Double-click to edit", {
      left: canvas.width / 2 - 100,
      top: canvas.height / 2 - 20,
      fontFamily: props.fontFamily || "Inter, sans-serif",
      fontSize: props.fontSize || 32,
      fill: props.color || "#FFFFFF",
      fontWeight: props.bold ? "bold" : "normal",
      fontStyle: props.italic ? "italic" : "normal",
      underline: props.underline || false,
      textAlign: props.align || "left",
      shadow: props.shadow ? new fabric.Shadow({ color: "rgba(0,0,0,0.6)", blur: 6, offsetX: 2, offsetY: 2 }) : null,
      stroke: props.stroke ? (props.strokeColor || "#000000") : null,
      strokeWidth: props.stroke ? 1 : 0,
      backgroundColor: props.bg ? (props.bgColor || "rgba(0,0,0,0.5)") : "",
      name: "text",
      id: `text-${Date.now()}`,
    });
    canvas.add(text);
    canvas.setActiveObject(text);
    canvas.renderAll();
  }, []);

  // ─── Bootstrap Fabric.js ─────────────────────────────────────────────────
  useEffect(() => {
    let mounted = true;

    const init = async () => {
      const { fabric } = await import("fabric");
      if (!mounted || !canvasElRef.current) return;

      const container = containerRef.current;
      const w = container?.clientWidth || 900;
      const h = container?.clientHeight || 600;

      const canvas = new fabric.Canvas(canvasElRef.current, {
        width: w,
        height: h,
        backgroundColor: "#1a1a1a",
        selection: true,
        preserveObjectStacking: true,
        renderOnAddRemove: true,
      });
      fabricRef.current = canvas;

      // Load background image
      if (imageSrc) {
        fabric.Image.fromURL(
          imageSrc,
          (img) => {
            if (!img || !mounted) return;
            const scale = Math.min(w / img.width, h / img.height, 1);
            img.set({
              scaleX: scale,
              scaleY: scale,
              left: (w - img.width * scale) / 2,
              top: (h - img.height * scale) / 2,
              selectable: false,
              evented: false,
              name: "background-image",
              id: "background-image",
            });
            canvas.add(img);
            canvas.sendToBack(img);
            canvas.renderAll();
            saveSnapshot(canvas);
          },
          { crossOrigin: "anonymous" }
        );
      }

      // Bind events
      canvas.on("selection:created", (e) => onObjectSelect?.(e.selected?.[0]));
      canvas.on("selection:updated", (e) => onObjectSelect?.(e.selected?.[0]));
      canvas.on("selection:cleared", () => onObjectSelect?.(null));
      canvas.on("object:added", () => { notifyLayers(canvas); debouncedSave(canvas); });
      canvas.on("object:modified", () => { notifyLayers(canvas); debouncedSave(canvas); });
      canvas.on("object:removed", () => { notifyLayers(canvas); debouncedSave(canvas); });

      // Keyboard shortcuts
      const handleKeyDown = (e) => {
        if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") return;
        if (e.key === "Delete" || e.key === "Backspace") {
          const active = canvas.getActiveObjects();
          active.forEach(o => { if (o.name !== "background-image") canvas.remove(o); });
          canvas.discardActiveObject();
          canvas.renderAll();
        }
        if ((e.ctrlKey || e.metaKey) && e.key === "z") {
          e.preventDefault();
          if (e.shiftKey) doRedo(canvas);
          else doUndo(canvas);
        }
        if ((e.ctrlKey || e.metaKey) && e.key === "y") {
          e.preventDefault();
          doRedo(canvas);
        }
      };
      window.addEventListener("keydown", handleKeyDown);

      return () => {
        window.removeEventListener("keydown", handleKeyDown);
      };
    };

    init();

    return () => {
      mounted = false;
      clearTimeout(debTimerRef.current);
      fabricRef.current?.dispose();
      fabricRef.current = null;
    };
  }, [imageSrc]); // eslint-disable-line

  // ─── Resize observer ──────────────────────────────────────────────────────
  useEffect(() => {
    if (!containerRef.current) return;
    const ro = new ResizeObserver(() => {
      const canvas = fabricRef.current;
      if (!canvas || !containerRef.current) return;
      const w = containerRef.current.clientWidth;
      const h = containerRef.current.clientHeight;
      if (w > 0 && h > 0) {
        canvas.setWidth(w);
        canvas.setHeight(h);
        canvas.renderAll();
      }
    });
    ro.observe(containerRef.current);
    return () => ro.disconnect();
  }, []);

  // ─── Tool mode switcher ───────────────────────────────────────────────────
  useEffect(() => {
    const canvas = fabricRef.current;
    if (!canvas) return;

    canvas.isDrawingMode = false;
    canvas.selection = true;
    canvas.defaultCursor = "default";
    canvas.hoverCursor = "move";
    canvas.getObjects().forEach(o => {
      if (o.name !== "background-image") o.selectable = true;
    });

    if (activeTool === "draw") {
      canvas.isDrawingMode = true;
      applyBrush(canvas, toolProps);
    } else if (activeTool === "pan") {
      canvas.selection = false;
      canvas.defaultCursor = "grab";
      canvas.getObjects().forEach(o => { o.selectable = false; });
    }
  }, [activeTool, toolProps]);

  // ─── Undo / Redo helpers (need access to isRestoringRef) ─────────────────
  const doUndo = useCallback((canvas) => {
    if (!canvas || historyIdxRef.current <= 0) return;
    historyIdxRef.current -= 1;
    applySnapshot(canvas, historyRef.current[historyIdxRef.current], isRestoringRef);
  }, []);

  const doRedo = useCallback((canvas) => {
    const hist = historyRef.current;
    if (!canvas || historyIdxRef.current >= hist.length - 1) return;
    historyIdxRef.current += 1;
    applySnapshot(canvas, hist[historyIdxRef.current], isRestoringRef);
  }, []);

  // ─── Imperative API ───────────────────────────────────────────────────────
  useImperativeHandle(ref, () => ({
    undo: () => doUndo(fabricRef.current),
    redo: () => doRedo(fabricRef.current),
    canUndo: () => historyIdxRef.current > 0,
    canRedo: () => historyIdxRef.current < historyRef.current.length - 1,

    exportImage(format = "png", quality = 1) {
      const canvas = fabricRef.current;
      if (!canvas) return null;
      const fmt = format === "jpg" ? "jpeg" : format;
      return canvas.toDataURL({ format: fmt === "webp" ? "png" : fmt, quality, multiplier: 2 });
    },

    applyFilter(type, value) {
      const canvas = fabricRef.current;
      if (canvas) applyCanvasFilter(canvas, type, value);
    },

    addTextObject(props) { addText(fabricRef.current, props); },

    setDrawMode(enabled, brushProps = {}) {
      const canvas = fabricRef.current;
      if (!canvas) return;
      canvas.isDrawingMode = enabled;
      if (enabled) applyBrush(canvas, brushProps);
    },

    deleteSelected() {
      const canvas = fabricRef.current;
      if (!canvas) return;
      canvas.getActiveObjects().forEach(o => {
        if (o.name !== "background-image") canvas.remove(o);
      });
      canvas.discardActiveObject();
      canvas.renderAll();
    },

    addShape(shapeType, options = {}) { addShape(fabricRef.current, shapeType, options); },
    getObjects: () => fabricRef.current?.getObjects() || [],

    setObjectVisibility(obj, visible) {
      if (obj) { obj.visible = visible; fabricRef.current?.renderAll(); }
    },
    setObjectLock(obj, locked) {
      if (obj) {
        obj.selectable = !locked;
        obj.evented = !locked;
        fabricRef.current?.renderAll();
      }
    },

    zoomIn() {
      const canvas = fabricRef.current;
      if (!canvas) return;
      const z = Math.min(canvas.getZoom() * 1.25, 8);
      canvas.zoomToPoint({ x: canvas.width / 2, y: canvas.height / 2 }, z);
    },
    zoomOut() {
      const canvas = fabricRef.current;
      if (!canvas) return;
      const z = Math.max(canvas.getZoom() / 1.25, 0.1);
      canvas.zoomToPoint({ x: canvas.width / 2, y: canvas.height / 2 }, z);
    },
    zoomReset() {
      const canvas = fabricRef.current;
      if (!canvas) return;
      canvas.setZoom(1);
      canvas.setViewportTransform([1, 0, 0, 1, 0, 0]);
    },
    getZoom: () => fabricRef.current?.getZoom() || 1,

    flipH() {
      const canvas = fabricRef.current;
      const obj = canvas?.getActiveObject();
      if (obj) { obj.flipX = !obj.flipX; canvas.renderAll(); }
    },
    flipV() {
      const canvas = fabricRef.current;
      const obj = canvas?.getActiveObject();
      if (obj) { obj.flipY = !obj.flipY; canvas.renderAll(); }
    },
  }), [addText, doUndo, doRedo]);

  return (
    <div ref={containerRef} style={styles.container}>
      <canvas ref={canvasElRef} />
      <div style={styles.zoomHint}>Ctrl+Scroll to zoom · Delete to remove</div>
    </div>
  );
});

export default EditorCanvas;

// ─── Apply brush type ─────────────────────────────────────────────────────
async function applyBrush(canvas, props = {}) {
  if (!canvas) return;
  const { fabric } = await import("fabric");
  const type = props.brushType || "pencil";
  let brush;

  if (type === "spray") {
    brush = new fabric.SprayBrush(canvas);
    brush.density = 20;
    brush.dotWidth = props.size || 4;
  } else if (type === "marker") {
    brush = new fabric.PencilBrush(canvas);
    brush.decimate = 3;
  } else {
    brush = new fabric.PencilBrush(canvas);
  }

  const color = props.color || "#00E87A";
  const opacity = props.opacity !== undefined ? props.opacity : 1;
  const hex = color.startsWith("#") ? color : color;
  // Apply opacity by constructing rgba
  const r = parseInt(hex.slice(1, 3), 16) || 0;
  const g = parseInt(hex.slice(3, 5), 16) || 0;
  const b = parseInt(hex.slice(5, 7), 16) || 0;
  brush.color = `rgba(${r},${g},${b},${opacity})`;
  brush.width = props.size || 4;
  canvas.freeDrawingBrush = brush;
}

// ─── Apply canvas filter ──────────────────────────────────────────────────
async function applyCanvasFilter(canvas, type, value) {
  const { fabric } = await import("fabric");
  const bgImg = canvas.getObjects().find(o => o.name === "background-image");
  if (!bgImg?.filters) { if (bgImg) bgImg.filters = []; else return; }

  const FilterMap = {
    brightness: fabric.Image.filters.Brightness,
    contrast: fabric.Image.filters.Contrast,
    saturation: fabric.Image.filters.Saturation,
    hue: fabric.Image.filters.HueRotation,
    blur: fabric.Image.filters.Blur,
    grayscale: fabric.Image.filters.Grayscale,
    sepia: fabric.Image.filters.Sepia,
    invert: fabric.Image.filters.Invert,
    noise: fabric.Image.filters.Noise,
    pixelate: fabric.Image.filters.Pixelate,
    sharpen: fabric.Image.filters.Convolute,
    vibrance: fabric.Image.filters.Vibrance,
  };

  const FilterClass = FilterMap[type];
  if (!FilterClass) return;

  bgImg.filters = bgImg.filters.filter(f => !(f instanceof FilterClass));

  const boolTypes = ["grayscale", "sepia", "invert"];
  if (boolTypes.includes(type)) {
    if (value) bgImg.filters.push(new FilterClass());
  } else if (type === "sharpen" && value) {
    bgImg.filters.push(new FilterClass({ matrix: [0, -1, 0, -1, 5, -1, 0, -1, 0] }));
  } else if (type === "blur" && value > 0) {
    bgImg.filters.push(new FilterClass({ blur: value }));
  } else if (type === "brightness") {
    bgImg.filters.push(new FilterClass({ brightness: value }));
  } else if (type === "contrast") {
    bgImg.filters.push(new FilterClass({ contrast: value }));
  } else if (type === "saturation") {
    bgImg.filters.push(new FilterClass({ saturation: value }));
  } else if (type === "hue") {
    bgImg.filters.push(new FilterClass({ rotation: value }));
  } else if (type === "noise" && value > 0) {
    bgImg.filters.push(new FilterClass({ noise: value }));
  } else if (type === "pixelate" && value > 2) {
    bgImg.filters.push(new FilterClass({ blocksize: Math.round(value) }));
  } else if (type === "vibrance") {
    bgImg.filters.push(new FilterClass({ vibrance: value }));
  }

  bgImg.applyFilters();
  canvas.renderAll();
}

// ─── Add shape ────────────────────────────────────────────────────────────
async function addShape(canvas, shapeType, options = {}) {
  if (!canvas) return;
  const { fabric } = await import("fabric");
  const defaults = {
    left: canvas.width / 2 - 60,
    top: canvas.height / 2 - 60,
    fill: "transparent",
    stroke: options.color || "#00E87A",
    strokeWidth: options.strokeWidth || 2,
    selectable: true,
    id: `shape-${Date.now()}`,
    name: shapeType,
  };

  let shape;
  switch (shapeType) {
    case "rect":
      shape = new fabric.Rect({ ...defaults, width: 120, height: 80 }); break;
    case "circle":
      shape = new fabric.Circle({ ...defaults, radius: 60 }); break;
    case "triangle":
      shape = new fabric.Triangle({ ...defaults, width: 120, height: 100 }); break;
    case "line":
      shape = new fabric.Line([0, 0, 150, 0], {
        ...defaults,
        stroke: options.color || "#00E87A",
        strokeWidth: options.strokeWidth || 3,
      }); break;
    default: return;
  }

  canvas.add(shape);
  canvas.setActiveObject(shape);
  canvas.renderAll();
}

// ─── Apply snapshot (undo/redo) ───────────────────────────────────────────
async function applySnapshot(canvas, json, isRestoringRef) {
  if (!canvas || !json) return;
  isRestoringRef.current = true;
  canvas.loadFromJSON(json, () => {
    canvas.renderAll();
    isRestoringRef.current = false;
  });
}

const styles = {
  container: {
    flex: 1,
    width: "100%",
    height: "100%",
    overflow: "hidden",
    borderRadius: "12px",
    border: "1px solid var(--rim)",
    background: "#111",
    position: "relative",
    cursor: "crosshair",
  },
  zoomHint: {
    position: "absolute",
    bottom: "10px",
    left: "50%",
    transform: "translateX(-50%)",
    fontSize: "10px",
    color: "rgba(255,255,255,0.25)",
    pointerEvents: "none",
    whiteSpace: "nowrap",
    letterSpacing: "0.04em",
  },
};
