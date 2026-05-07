import { useState, useCallback } from "react";
import { FiRefreshCw } from "react-icons/fi";

const SLIDERS = [
  { id: "brightness", label: "Brightness",  min: -1,   max: 1,   step: 0.01, default: 0 },
  { id: "contrast",   label: "Contrast",    min: -1,   max: 1,   step: 0.01, default: 0 },
  { id: "saturation", label: "Saturation",  min: -1,   max: 1,   step: 0.01, default: 0 },
  { id: "hue",        label: "Hue Rotate",  min: -1,   max: 1,   step: 0.01, default: 0 },
  { id: "blur",       label: "Blur",        min: 0,    max: 1,   step: 0.01, default: 0 },
  { id: "noise",      label: "Noise",       min: 0,    max: 200, step: 1,    default: 0 },
  { id: "pixelate",   label: "Pixelate",    min: 2,    max: 20,  step: 1,    default: 2 },
  { id: "vibrance",   label: "Vibrance",    min: -1,   max: 1,   step: 0.01, default: 0 },
];

const TOGGLES = [
  { id: "grayscale", label: "Grayscale" },
  { id: "sepia",     label: "Sepia" },
  { id: "invert",    label: "Invert" },
  { id: "sharpen",   label: "Sharpen" },
];

const PRESETS = [
  { id: "vivid",     label: "Vivid",     dot: "#FF5C38", values: { brightness: 0.05, contrast: 0.2,  saturation: 0.4,  hue: 0 } },
  { id: "cool",      label: "Cool",      dot: "#38C4FF", values: { brightness: 0,    contrast: 0.1,  saturation: 0.1,  hue: -0.15 } },
  { id: "warm",      label: "Warm",      dot: "#F5C842", values: { brightness: 0.08, contrast: 0.05, saturation: 0.2,  hue: 0.1 } },
  { id: "faded",     label: "Faded",     dot: "#7FA896", values: { brightness: 0.1,  contrast: -0.3, saturation: -0.3, hue: 0 } },
  { id: "dramatic",  label: "Dramatic",  dot: "#C084FC", values: { brightness:-0.05, contrast: 0.5,  saturation: -0.1, hue: 0 } },
  { id: "noir",      label: "Noir",      dot: "#E0E0E0", values: { brightness: 0,    contrast: 0.3,  saturation: -1,   hue: 0 } },
  { id: "golden",    label: "Golden",    dot: "#F5A623", values: { brightness: 0.1,  contrast: 0.15, saturation: 0.3,  hue: 0.12 } },
];

function buildDefaults() {
  const d = {};
  SLIDERS.forEach(s => { d[s.id] = s.default; });
  TOGGLES.forEach(t => { d[t.id] = false; });
  return d;
}

export default function FiltersPanel({ onApply }) {
  const [values, setValues] = useState(buildDefaults);
  const [activePreset, setActivePreset] = useState(null);

  const update = useCallback((id, value) => {
    setValues(v => ({ ...v, [id]: value }));
    setActivePreset(null);
    onApply?.(id, value);
  }, [onApply]);

  const applyPreset = useCallback((preset) => {
    setActivePreset(preset.id);
    const next = { ...buildDefaults(), ...preset.values };
    setValues(next);
    Object.entries(preset.values).forEach(([k, v]) => onApply?.(k, v));
    // reset omitted sliders
    SLIDERS.forEach(s => {
      if (!(s.id in preset.values)) onApply?.(s.id, s.default);
    });
  }, [onApply]);

  const resetAll = useCallback(() => {
    const d = buildDefaults();
    setValues(d);
    setActivePreset(null);
    SLIDERS.forEach(s => onApply?.(s.id, s.default));
    TOGGLES.forEach(t => onApply?.(t.id, false));
  }, [onApply]);

  const pct = (v, min, max) => Math.round(((v - min) / (max - min)) * 100);

  return (
    <div style={s.panel}>
      <div style={s.header}>
        <span style={s.title}>Filters</span>
        <button style={s.resetBtn} onClick={resetAll} title="Reset all filters">
          <FiRefreshCw size={12} /> Reset
        </button>
      </div>

      {/* Presets */}
      <div style={s.section}>
        <p style={s.sectionLabel}>Presets</p>
        <div style={s.presetGrid}>
          {PRESETS.map(p => (
            <button
              key={p.id}
              style={{ ...s.presetBtn, ...(activePreset === p.id ? s.presetBtnActive : {}) }}
              onClick={() => applyPreset(p)}
            >
              <div style={{ ...s.presetDot, background: p.dot }} />
              <span>{p.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Sliders */}
      <div style={s.section}>
        <p style={s.sectionLabel}>Adjustments</p>
        <div style={s.sliders}>
          {SLIDERS.map(sl => (
            <div key={sl.id} style={s.sliderRow}>
              <div style={s.sliderTop}>
                <span style={s.sliderLabel}>{sl.label}</span>
                <span style={s.sliderVal}>
                  {sl.id === "noise" || sl.id === "pixelate"
                    ? Math.round(values[sl.id])
                    : `${pct(values[sl.id], sl.min, sl.max)}%`}
                </span>
              </div>
              <input
                type="range"
                min={sl.min}
                max={sl.max}
                step={sl.step}
                value={values[sl.id]}
                onChange={e => update(sl.id, Number(e.target.value))}
                style={s.slider}
              />
            </div>
          ))}
        </div>
      </div>

      {/* Toggle effects */}
      <div style={s.section}>
        <p style={s.sectionLabel}>Effects</p>
        <div style={s.toggleGrid}>
          {TOGGLES.map(t => (
            <button
              key={t.id}
              style={{ ...s.toggleBtn, ...(values[t.id] ? s.toggleActive : {}) }}
              onClick={() => update(t.id, !values[t.id])}
            >
              {t.label}
            </button>
          ))}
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
    overflow: "hidden",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "14px 16px 10px",
    borderBottom: "1px solid var(--rim)",
    flexShrink: 0,
  },
  title: { fontSize: "13px", fontWeight: "700", color: "var(--txt)", letterSpacing: "-0.01em" },
  resetBtn: {
    display: "flex", alignItems: "center", gap: "5px",
    background: "transparent", border: "1px solid var(--rim2)",
    color: "var(--txt3)", padding: "4px 10px", borderRadius: "6px",
    fontSize: "11px", fontWeight: "600", cursor: "pointer", fontFamily: "inherit",
  },
  section: { padding: "12px 16px", borderBottom: "1px solid var(--rim)", flexShrink: 0 },
  sectionLabel: {
    fontSize: "10px", fontWeight: "700", color: "var(--txt3)",
    textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: "10px",
  },
  presetGrid: { display: "flex", flexWrap: "wrap", gap: "6px" },
  presetBtn: {
    display: "flex", alignItems: "center", gap: "6px",
    background: "var(--surface2)", border: "1px solid var(--rim)",
    color: "var(--txt2)", padding: "6px 10px", borderRadius: "8px",
    fontSize: "11px", fontWeight: "600", cursor: "pointer", fontFamily: "inherit",
    transition: "all 0.12s",
  },
  presetBtnActive: {
    background: "var(--jade-ghost)", border: "1px solid rgba(0,232,122,0.4)",
    color: "var(--jade)",
  },
  presetDot: { width: "8px", height: "8px", borderRadius: "50%", flexShrink: 0 },
  sliders: { display: "flex", flexDirection: "column", gap: "10px", overflowY: "auto", maxHeight: "260px" },
  sliderRow: { display: "flex", flexDirection: "column", gap: "4px" },
  sliderTop: { display: "flex", justifyContent: "space-between", alignItems: "center" },
  sliderLabel: { fontSize: "11px", color: "var(--txt2)", fontWeight: "500" },
  sliderVal: { fontSize: "10px", color: "var(--txt3)", fontWeight: "700", minWidth: "30px", textAlign: "right" },
  slider: { width: "100%", accentColor: "var(--jade)", cursor: "pointer", height: "4px" },
  toggleGrid: { display: "flex", flexWrap: "wrap", gap: "6px" },
  toggleBtn: {
    background: "var(--surface2)", border: "1px solid var(--rim)",
    color: "var(--txt2)", padding: "6px 12px", borderRadius: "8px",
    fontSize: "11px", fontWeight: "600", cursor: "pointer", fontFamily: "inherit",
    transition: "all 0.12s",
  },
  toggleActive: {
    background: "var(--jade-ghost)", border: "1px solid rgba(0,232,122,0.4)", color: "var(--jade)",
  },
};
