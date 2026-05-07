import { useState, useEffect } from "react";

const BRUSH_TYPES = [
  { id: "pencil",  label: "Pencil",  icon: "✏️" },
  { id: "marker",  label: "Marker",  icon: "🖊" },
  { id: "spray",   label: "Spray",   icon: "💨" },
];

const COLORS = [
  "#00E87A", "#38C4FF", "#FF5C38", "#F5C842",
  "#C084FC", "#FFFFFF", "#000000", "#FB923C",
  "#F472B6", "#34D399", "#FCA5A5", "#6EE7B7",
];

const SIZES = [2, 4, 8, 14, 22, 36];

export default function DrawTool({ onUpdate }) {
  const [brushType, setBrushType] = useState("pencil");
  const [color, setColor] = useState("#00E87A");
  const [size, setSize] = useState(4);
  const [opacity, setOpacity] = useState(1);

  useEffect(() => {
    onUpdate?.({ brushType, color, size, opacity });
  }, [brushType, color, size, opacity]); // eslint-disable-line

  const hexToRgba = (hex, alpha) => {
    const clean = hex.replace("#", "");
    const r = parseInt(clean.slice(0, 2), 16) || 0;
    const g = parseInt(clean.slice(2, 4), 16) || 0;
    const b = parseInt(clean.slice(4, 6), 16) || 0;
    return `rgba(${r},${g},${b},${alpha})`;
  };

  const previewColor = color.startsWith("#") ? hexToRgba(color, opacity) : color;

  return (
    <div style={s.panel}>
      <div style={s.header}>
        <span style={s.title}>Draw Tool</span>
        <div
          style={{
            ...s.preview,
            background: previewColor,
            width: `${Math.min(size * 2 + 8, 40)}px`,
            height: `${Math.min(size * 2 + 8, 40)}px`,
            borderRadius: brushType === "spray" ? "4px" : "50%",
          }}
        />
      </div>

      {/* Brush type */}
      <div style={s.section}>
        <p style={s.label}>Brush Type</p>
        <div style={s.row}>
          {BRUSH_TYPES.map(b => (
            <button
              key={b.id}
              style={{
                ...s.brushBtn,
                ...(brushType === b.id ? s.brushActive : {}),
              }}
              onClick={() => setBrushType(b.id)}
            >
              <span style={{ fontSize: "16px" }}>{b.icon}</span>
              <span style={s.brushLabel}>{b.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Colors */}
      <div style={s.section}>
        <p style={s.label}>Color</p>
        <div style={s.colorGrid}>
          {COLORS.map(c => (
            <button
              key={c}
              style={{
                ...s.colorDot,
                background: c,
                ...(color === c ? s.colorActive : {}),
              }}
              onClick={() => setColor(c)}
            />
          ))}
          <input
            type="color"
            value={color.startsWith("#") ? color : "#00E87A"}
            onChange={e => setColor(e.target.value)}
            style={s.colorPicker}
            title="Custom color"
          />
        </div>
      </div>

      {/* Size */}
      <div style={s.section}>
        <p style={s.label}>Brush Size — {size}px</p>
        <input
          type="range" min={1} max={80} step={1}
          value={size}
          onChange={e => setSize(Number(e.target.value))}
          style={s.slider}
        />
        <div style={s.sizePills}>
          {SIZES.map(sz => (
            <button
              key={sz}
              style={{ ...s.sizePill, ...(size === sz ? s.sizePillActive : {}) }}
              onClick={() => setSize(sz)}
            >
              {sz}
            </button>
          ))}
        </div>
      </div>

      {/* Opacity */}
      <div style={s.section}>
        <p style={s.label}>Opacity — {Math.round(opacity * 100)}%</p>
        <input
          type="range" min={0.05} max={1} step={0.01}
          value={opacity}
          onChange={e => setOpacity(Number(e.target.value))}
          style={s.slider}
        />
        <div style={s.opacityPreview}>
          {[0.25, 0.5, 0.75, 1].map(o => (
            <button
              key={o}
              style={{ ...s.opacityDot, opacity: o, background: color, ...(opacity === o ? s.opacityDotActive : {}) }}
              onClick={() => setOpacity(o)}
            />
          ))}
        </div>
      </div>

      {/* Stroke preview */}
      <div style={s.section}>
        <p style={s.label}>Stroke Preview</p>
        <div style={s.strokePreview}>
          <svg width="100%" height="40" viewBox="0 0 220 40">
            <path
              d="M 10 20 Q 55 5 110 20 Q 165 35 210 20"
              fill="none"
              stroke={previewColor}
              strokeWidth={Math.min(size, 30)}
              strokeLinecap={brushType === "spray" ? "square" : "round"}
              strokeLinejoin="round"
            />
          </svg>
        </div>
      </div>
    </div>
  );
}

const s = {
  panel: {
    width: "260px",
    height: "100%",
    background: "var(--surface)",
    borderLeft: "1px solid var(--rim)",
    display: "flex",
    flexDirection: "column",
    overflowY: "auto",
  },
  header: {
    display: "flex", justifyContent: "space-between", alignItems: "center",
    padding: "14px 16px 10px", borderBottom: "1px solid var(--rim)", flexShrink: 0,
  },
  title: { fontSize: "13px", fontWeight: "700", color: "var(--txt)", letterSpacing: "-0.01em" },
  preview: {
    border: "2px solid var(--rim2)", flexShrink: 0,
    transition: "all 0.15s",
  },
  section: { padding: "12px 16px", borderBottom: "1px solid var(--rim)" },
  label: {
    fontSize: "10px", fontWeight: "700", color: "var(--txt3)",
    textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: "8px",
  },
  row: { display: "flex", gap: "6px" },
  brushBtn: {
    flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: "4px",
    padding: "10px 8px", background: "var(--surface2)",
    border: "1px solid var(--rim)", borderRadius: "10px",
    cursor: "pointer", fontFamily: "inherit", transition: "all 0.12s",
  },
  brushActive: { background: "var(--jade-ghost)", border: "1px solid rgba(0,232,122,0.4)" },
  brushLabel: { fontSize: "10px", fontWeight: "600", color: "var(--txt2)", letterSpacing: "0.02em" },
  colorGrid: { display: "flex", flexWrap: "wrap", gap: "6px", alignItems: "center" },
  colorDot: {
    width: "22px", height: "22px", borderRadius: "50%",
    border: "2px solid transparent", cursor: "pointer", flexShrink: 0,
    transition: "transform 0.1s",
  },
  colorActive: { border: "2px solid var(--jade)", transform: "scale(1.2)" },
  colorPicker: {
    width: "22px", height: "22px", borderRadius: "50%",
    border: "2px solid var(--rim2)", cursor: "pointer",
    padding: 0, background: "none",
  },
  slider: { width: "100%", accentColor: "var(--jade)", cursor: "pointer", marginBottom: "8px" },
  sizePills: { display: "flex", gap: "4px" },
  sizePill: {
    background: "var(--surface2)", border: "1px solid var(--rim)",
    color: "var(--txt3)", padding: "3px 7px", borderRadius: "5px",
    fontSize: "10px", fontWeight: "700", cursor: "pointer", fontFamily: "inherit",
  },
  sizePillActive: { background: "var(--jade-ghost)", border: "1px solid var(--jade)", color: "var(--jade)" },
  opacityPreview: { display: "flex", gap: "8px" },
  opacityDot: {
    width: "22px", height: "22px", borderRadius: "50%",
    border: "2px solid transparent", cursor: "pointer", flexShrink: 0,
  },
  opacityDotActive: { border: "2px solid var(--jade)" },
  strokePreview: {
    background: "var(--surface2)", borderRadius: "8px",
    border: "1px solid var(--rim)", overflow: "hidden",
  },
};
