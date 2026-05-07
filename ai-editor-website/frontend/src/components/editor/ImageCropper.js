import { useState, useCallback } from "react";
import Cropper from "react-easy-crop";
import { FiCheck, FiX, FiRotateCcw, FiRotateCw } from "react-icons/fi";

// Utility to actually crop the image using a canvas
async function getCroppedImg(imageSrc, pixelCrop, rotation = 0) {
  const image = await createImageBitmap(await fetch(imageSrc).then(r => r.blob()));
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");

  const maxSize = Math.max(image.width, image.height);
  const safeArea = 2 * ((maxSize / 2) * Math.sqrt(2));

  canvas.width = safeArea;
  canvas.height = safeArea;

  ctx.translate(safeArea / 2, safeArea / 2);
  ctx.rotate((rotation * Math.PI) / 180);
  ctx.translate(-safeArea / 2, -safeArea / 2);

  ctx.drawImage(
    image,
    safeArea / 2 - image.width / 2,
    safeArea / 2 - image.height / 2
  );

  const data = ctx.getImageData(0, 0, safeArea, safeArea);

  canvas.width = pixelCrop.width;
  canvas.height = pixelCrop.height;

  ctx.putImageData(
    data,
    Math.round(0 - safeArea / 2 + image.width / 2 - pixelCrop.x),
    Math.round(0 - safeArea / 2 + image.height / 2 - pixelCrop.y)
  );

  return new Promise((resolve) => {
    canvas.toBlob((blob) => {
      resolve(URL.createObjectURL(blob));
    }, "image/png");
  });
}

const ASPECT_PRESETS = [
  { label: "Free", value: null },
  { label: "1:1", value: 1 },
  { label: "4:3", value: 4 / 3 },
  { label: "16:9", value: 16 / 9 },
  { label: "3:2", value: 3 / 2 },
  { label: "9:16", value: 9 / 16 },
];

export default function ImageCropper({ image, onCropDone, onCancel }) {
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [aspect, setAspect] = useState(null);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);
  const [loading, setLoading] = useState(false);

  const onCropComplete = useCallback((_, croppedPixels) => {
    setCroppedAreaPixels(croppedPixels);
  }, []);

  const handleConfirm = async () => {
    if (!croppedAreaPixels) return;
    setLoading(true);
    try {
      const url = await getCroppedImg(image, croppedAreaPixels, rotation);
      onCropDone(url);
    } catch (e) {
      console.error("Crop failed", e);
    } finally {
      setLoading(false);
    }
  };

  const handleSkip = () => onCropDone(image);

  return (
    <div style={styles.wrapper}>
      <div style={styles.header}>
        <div>
          <h3 style={styles.title}>Crop Image</h3>
          <p style={styles.subtitle}>Drag to reposition · Pinch or scroll to zoom</p>
        </div>
        <div style={styles.headerActions}>
          <button style={styles.skipBtn} onClick={handleSkip}>Skip crop</button>
          <button style={styles.cancelBtn} onClick={onCancel}>
            <FiX size={14} /> Cancel
          </button>
          <button
            style={{ ...styles.confirmBtn, opacity: loading ? 0.6 : 1 }}
            onClick={handleConfirm}
            disabled={loading}
          >
            <FiCheck size={14} />
            {loading ? "Cropping…" : "Apply Crop"}
          </button>
        </div>
      </div>

      {/* Controls bar */}
      <div style={styles.controlsBar}>
        {/* Aspect ratio */}
        <div style={styles.controlGroup}>
          <span style={styles.controlLabel}>Aspect</span>
          <div style={styles.presetRow}>
            {ASPECT_PRESETS.map((p) => (
              <button
                key={p.label}
                style={{
                  ...styles.presetBtn,
                  ...(aspect === p.value ? styles.presetBtnActive : {}),
                }}
                onClick={() => setAspect(p.value)}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        {/* Zoom */}
        <div style={styles.controlGroup}>
          <span style={styles.controlLabel}>Zoom {zoom.toFixed(1)}×</span>
          <input
            type="range"
            min={1}
            max={3}
            step={0.05}
            value={zoom}
            onChange={(e) => setZoom(Number(e.target.value))}
            style={styles.slider}
          />
        </div>

        {/* Rotation */}
        <div style={styles.controlGroup}>
          <span style={styles.controlLabel}>Rotate {rotation}°</span>
          <div style={styles.rotateRow}>
            <button style={styles.rotateBtn} onClick={() => setRotation(r => r - 90)}>
              <FiRotateCcw size={14} />
            </button>
            <input
              type="range"
              min={-180}
              max={180}
              step={1}
              value={rotation}
              onChange={(e) => setRotation(Number(e.target.value))}
              style={styles.slider}
            />
            <button style={styles.rotateBtn} onClick={() => setRotation(r => r + 90)}>
              <FiRotateCw size={14} />
            </button>
          </div>
        </div>
      </div>

      {/* Canvas area */}
      <div style={styles.cropArea}>
        <Cropper
          image={image}
          crop={crop}
          zoom={zoom}
          rotation={rotation}
          aspect={aspect}
          onCropChange={setCrop}
          onZoomChange={setZoom}
          onCropComplete={onCropComplete}
          showGrid
        />
      </div>
    </div>
  );
}

const styles = {
  wrapper: {
    flex: 1,
    display: "flex",
    flexDirection: "column",
    overflow: "hidden",
    background: "var(--ink2)",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "14px 20px",
    borderBottom: "1px solid var(--rim)",
    flexShrink: 0,
  },
  title: {
    fontSize: "16px",
    fontWeight: "700",
    color: "var(--txt)",
    letterSpacing: "-0.02em",
  },
  subtitle: {
    fontSize: "12px",
    color: "var(--txt3)",
    marginTop: "2px",
  },
  headerActions: {
    display: "flex",
    gap: "8px",
    alignItems: "center",
  },
  skipBtn: {
    background: "transparent",
    border: "none",
    color: "var(--txt3)",
    fontSize: "12px",
    cursor: "pointer",
    padding: "8px 12px",
    fontFamily: "inherit",
    textDecoration: "underline",
  },
  cancelBtn: {
    display: "flex",
    alignItems: "center",
    gap: "5px",
    background: "transparent",
    border: "1px solid var(--rim2)",
    color: "var(--txt2)",
    padding: "8px 14px",
    borderRadius: "8px",
    fontSize: "12px",
    fontWeight: "600",
    cursor: "pointer",
    fontFamily: "inherit",
  },
  confirmBtn: {
    display: "flex",
    alignItems: "center",
    gap: "5px",
    background: "var(--jade)",
    border: "none",
    color: "var(--ink)",
    padding: "8px 18px",
    borderRadius: "8px",
    fontSize: "12px",
    fontWeight: "700",
    cursor: "pointer",
    fontFamily: "inherit",
    transition: "opacity 0.15s",
  },
  controlsBar: {
    display: "flex",
    gap: "24px",
    padding: "12px 20px",
    borderBottom: "1px solid var(--rim)",
    background: "var(--surface)",
    flexShrink: 0,
    flexWrap: "wrap",
    alignItems: "center",
  },
  controlGroup: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
  },
  controlLabel: {
    fontSize: "11px",
    color: "var(--txt3)",
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: "0.08em",
    whiteSpace: "nowrap",
    minWidth: "70px",
  },
  presetRow: {
    display: "flex",
    gap: "4px",
  },
  presetBtn: {
    background: "var(--surface2)",
    border: "1px solid var(--rim)",
    color: "var(--txt2)",
    padding: "5px 10px",
    borderRadius: "6px",
    fontSize: "11px",
    fontWeight: "600",
    cursor: "pointer",
    fontFamily: "inherit",
    transition: "all 0.15s",
  },
  presetBtnActive: {
    background: "var(--jade-ghost)",
    border: "1px solid var(--jade)",
    color: "var(--jade)",
  },
  slider: {
    width: "120px",
    accentColor: "var(--jade)",
    cursor: "pointer",
  },
  rotateRow: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
  },
  rotateBtn: {
    background: "var(--surface2)",
    border: "1px solid var(--rim)",
    color: "var(--txt2)",
    width: "28px",
    height: "28px",
    borderRadius: "6px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
    flexShrink: 0,
  },
  cropArea: {
    flex: 1,
    position: "relative",
    overflow: "hidden",
  },
};
