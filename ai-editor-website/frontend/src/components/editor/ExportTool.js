import { useState } from "react";
import { FiDownload, FiCopy, FiCheck } from "react-icons/fi";

const FORMATS = [
  { id: "png",  label: "PNG",  desc: "Lossless · best for screenshots & graphics",   icon: "🖼",  hasQuality: false },
  { id: "jpeg", label: "JPEG", desc: "Smaller size · perfect for photos",              icon: "📷", hasQuality: true  },
  { id: "webp", label: "WebP", desc: "Modern format · best compression + quality",    icon: "🌐", hasQuality: true  },
];

const SCALES = [
  { id: 1, label: "1×",       desc: "Original" },
  { id: 2, label: "2×",       desc: "Retina / HiDPI" },
  { id: 3, label: "3×",       desc: "Ultra HD" },
];

export default function ExportTool({ onExport }) {
  const [format, setFormat]     = useState("png");
  const [quality, setQuality]   = useState(0.92);
  const [scale, setScale]       = useState(2);
  const [filename, setFilename] = useState("edited-image");
  const [copied, setCopied]     = useState(false);

  const currentFormat = FORMATS.find(f => f.id === format);

  const handleDownload = () => {
    onExport?.({ format, quality, scale, filename });
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(`${filename}.${format}`).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  return (
    <div style={s.panel}>
      <div style={s.header}>
        <span style={s.title}>Export Image</span>
      </div>

      <div style={s.scroll}>
        {/* Format */}
        <div style={s.section}>
          <p style={s.label}>Format</p>
          <div style={s.formatList}>
            {FORMATS.map(f => (
              <button
                key={f.id}
                style={{ ...s.formatBtn, ...(format === f.id ? s.formatActive : {}) }}
                onClick={() => setFormat(f.id)}
              >
                <span style={s.formatIcon}>{f.icon}</span>
                <div style={s.formatInfo}>
                  <span style={s.formatLabel}>{f.label}</span>
                  <span style={s.formatDesc}>{f.desc}</span>
                </div>
                {format === f.id && (
                  <div style={s.formatCheck}><FiCheck size={10} /></div>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Quality (only for JPEG / WebP) */}
        {currentFormat?.hasQuality && (
          <div style={s.section}>
            <p style={s.label}>Quality — {Math.round(quality * 100)}%</p>
            <input
              type="range" min={0.1} max={1} step={0.01}
              value={quality}
              onChange={e => setQuality(Number(e.target.value))}
              style={s.slider}
            />
            <div style={s.qualityHints}>
              <span style={s.qHint} onClick={() => setQuality(0.6)}>Low (small file)</span>
              <span style={s.qHint} onClick={() => setQuality(0.8)}>Medium</span>
              <span style={s.qHint} onClick={() => setQuality(0.92)}>High</span>
              <span style={s.qHint} onClick={() => setQuality(1)}>Max</span>
            </div>
          </div>
        )}

        {/* Scale */}
        <div style={s.section}>
          <p style={s.label}>Resolution Scale</p>
          <div style={s.scaleGrid}>
            {SCALES.map(sc => (
              <button
                key={sc.id}
                style={{ ...s.scaleBtn, ...(scale === sc.id ? s.scaleActive : {}) }}
                onClick={() => setScale(sc.id)}
              >
                <span style={s.scaleLabel}>{sc.label}</span>
                <span style={s.scaleDesc}>{sc.desc}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Filename */}
        <div style={s.section}>
          <p style={s.label}>Filename</p>
          <div style={s.filenameRow}>
            <input
              style={s.filenameInput}
              value={filename}
              onChange={e => setFilename(e.target.value.replace(/[^a-zA-Z0-9_\-. ]/g, ""))}
              placeholder="edited-image"
              spellCheck={false}
            />
            <span style={s.fileExt}>.{format}</span>
            <button style={s.copyBtn} onClick={handleCopy} title="Copy filename">
              {copied ? <FiCheck size={12} /> : <FiCopy size={12} />}
            </button>
          </div>
        </div>

        {/* Summary card */}
        <div style={s.section}>
          <div style={s.summaryCard}>
            <div style={s.summaryRow}>
              <span style={s.summaryKey}>Format</span>
              <span style={s.summaryVal}>{currentFormat?.label}</span>
            </div>
            {currentFormat?.hasQuality && (
              <div style={s.summaryRow}>
                <span style={s.summaryKey}>Quality</span>
                <span style={s.summaryVal}>{Math.round(quality * 100)}%</span>
              </div>
            )}
            <div style={s.summaryRow}>
              <span style={s.summaryKey}>Scale</span>
              <span style={s.summaryVal}>{scale}× resolution</span>
            </div>
            <div style={s.summaryRow}>
              <span style={s.summaryKey}>File</span>
              <span style={s.summaryVal}>{filename}.{format}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Download button */}
      <div style={s.downloadWrap}>
        <button style={s.downloadBtn} onClick={handleDownload}>
          <FiDownload size={15} />
          Download {currentFormat?.label}
        </button>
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
    padding: "14px 16px 10px",
    borderBottom: "1px solid var(--rim)", flexShrink: 0,
  },
  title: { fontSize: "13px", fontWeight: "700", color: "var(--txt)", letterSpacing: "-0.01em" },
  scroll: { flex: 1, overflowY: "auto" },
  section: { padding: "12px 16px", borderBottom: "1px solid var(--rim)" },
  label: {
    fontSize: "10px", fontWeight: "700", color: "var(--txt3)",
    textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: "8px",
  },
  formatList: { display: "flex", flexDirection: "column", gap: "6px" },
  formatBtn: {
    display: "flex", alignItems: "center", gap: "10px",
    background: "var(--surface2)", border: "1px solid var(--rim)",
    borderRadius: "10px", padding: "10px 12px",
    cursor: "pointer", fontFamily: "inherit", transition: "all 0.12s",
    textAlign: "left",
  },
  formatActive: {
    background: "var(--jade-ghost)", border: "1px solid rgba(0,232,122,0.4)",
  },
  formatIcon: { fontSize: "18px", flexShrink: 0 },
  formatInfo: { flex: 1, display: "flex", flexDirection: "column", gap: "2px" },
  formatLabel: { fontSize: "12px", fontWeight: "700", color: "var(--txt)" },
  formatDesc: { fontSize: "10px", color: "var(--txt3)", lineHeight: "1.3" },
  formatCheck: {
    width: "18px", height: "18px", background: "var(--jade)",
    borderRadius: "50%", display: "flex", alignItems: "center",
    justifyContent: "center", color: "var(--ink)", flexShrink: 0,
  },
  slider: { width: "100%", accentColor: "var(--jade)", cursor: "pointer", marginBottom: "6px" },
  qualityHints: { display: "flex", justifyContent: "space-between" },
  qHint: {
    fontSize: "10px", color: "var(--txt3)", cursor: "pointer",
    transition: "color 0.1s",
  },
  scaleGrid: { display: "flex", gap: "6px" },
  scaleBtn: {
    flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: "3px",
    padding: "10px 6px",
    background: "var(--surface2)", border: "1px solid var(--rim)",
    borderRadius: "10px", cursor: "pointer", fontFamily: "inherit", transition: "all 0.12s",
  },
  scaleActive: { background: "var(--jade-ghost)", border: "1px solid rgba(0,232,122,0.4)" },
  scaleLabel: { fontSize: "14px", fontWeight: "800", color: "var(--txt)" },
  scaleDesc: { fontSize: "9px", color: "var(--txt3)", textAlign: "center" },
  filenameRow: { display: "flex", alignItems: "center", gap: "4px" },
  filenameInput: {
    flex: 1, background: "var(--surface2)", border: "1px solid var(--rim2)",
    borderRadius: "8px", color: "var(--txt)", padding: "7px 10px",
    fontFamily: "inherit", fontSize: "12px", outline: "none",
  },
  fileExt: {
    fontSize: "12px", color: "var(--txt3)", fontWeight: "600",
    flexShrink: 0, padding: "0 2px",
  },
  copyBtn: {
    width: "32px", height: "32px",
    background: "var(--surface2)", border: "1px solid var(--rim2)",
    color: "var(--txt3)", borderRadius: "8px",
    display: "flex", alignItems: "center", justifyContent: "center",
    cursor: "pointer", flexShrink: 0,
  },
  summaryCard: {
    background: "var(--surface2)", borderRadius: "10px",
    border: "1px solid var(--rim)", padding: "10px 14px",
    display: "flex", flexDirection: "column", gap: "6px",
  },
  summaryRow: { display: "flex", justifyContent: "space-between", alignItems: "center" },
  summaryKey: { fontSize: "11px", color: "var(--txt3)", fontWeight: "500" },
  summaryVal: { fontSize: "11px", color: "var(--txt)", fontWeight: "700" },
  downloadWrap: {
    padding: "14px 16px",
    borderTop: "1px solid var(--rim)", flexShrink: 0,
  },
  downloadBtn: {
    width: "100%",
    display: "flex", alignItems: "center", justifyContent: "center", gap: "8px",
    background: "linear-gradient(135deg, var(--jade), var(--sky))",
    border: "none", color: "var(--ink)",
    padding: "12px 16px", borderRadius: "10px",
    fontSize: "13px", fontWeight: "800", cursor: "pointer",
    fontFamily: "inherit", letterSpacing: "0.01em",
    transition: "opacity 0.15s",
  },
};
