import { useState } from "react";
import { FiBold, FiItalic, FiAlignLeft, FiAlignCenter, FiAlignRight, FiPlus } from "react-icons/fi";

const FONTS = [
  "Inter", "Georgia", "Times New Roman", "Courier New",
  "Arial Black", "Trebuchet MS", "Impact", "Palatino",
  "Comic Sans MS", "Garamond",
];

const COLORS = [
  "#FFFFFF", "#000000", "#00E87A", "#38C4FF",
  "#FF5C38", "#F5C842", "#C084FC", "#FB923C",
  "#F472B6", "#34D399", "#FCA5A5", "#6EE7B7",
];

const QUICK_SIZES = [16, 24, 32, 48, 64, 96];

export default function TextTool({ onAdd }) {
  const [text, setText] = useState("Your text here");
  const [color, setColor] = useState("#FFFFFF");
  const [fontFamily, setFontFamily] = useState("Inter");
  const [fontSize, setFontSize] = useState(32);
  const [bold, setBold] = useState(false);
  const [italic, setItalic] = useState(false);
  const [underline, setUnderline] = useState(false);
  const [align, setAlign] = useState("left");
  const [shadow, setShadow] = useState(false);
  const [stroke, setStroke] = useState(false);
  const [strokeColor, setStrokeColor] = useState("#000000");
  const [bg, setBg] = useState(false);
  const [bgColor, setBgColor] = useState("rgba(0,0,0,0.5)");

  const handleAdd = () => {
    onAdd?.({
      text, color, fontFamily, fontSize,
      bold, italic, underline,
      align, shadow,
      stroke, strokeColor,
      bg, bgColor,
    });
  };

  const ToggleBtn = ({ active, onClick, title, children }) => (
    <button
      title={title}
      onClick={onClick}
      style={{ ...s.toggleBtn, ...(active ? s.toggleActive : {}) }}
    >
      {children}
    </button>
  );

  return (
    <div style={s.panel}>
      <div style={s.header}>
        <span style={s.title}>Text Tool</span>
        <button style={s.addBtn} onClick={handleAdd}>
          <FiPlus size={12} /> Add Text
        </button>
      </div>

      <div style={s.scroll}>
        {/* Content */}
        <div style={s.section}>
          <label style={s.label}>Content</label>
          <textarea
            style={s.textarea}
            value={text}
            onChange={e => setText(e.target.value)}
            rows={3}
            placeholder="Type your text…"
          />
        </div>

        {/* Font */}
        <div style={s.section}>
          <label style={s.label}>Font Family</label>
          <select
            style={s.select}
            value={fontFamily}
            onChange={e => setFontFamily(e.target.value)}
          >
            {FONTS.map(f => <option key={f} value={f}>{f}</option>)}
          </select>
        </div>

        {/* Size */}
        <div style={s.section}>
          <label style={s.label}>Size — {fontSize}px</label>
          <input
            type="range" min={8} max={200} step={1}
            value={fontSize}
            onChange={e => setFontSize(Number(e.target.value))}
            style={s.slider}
          />
          <div style={s.quickSizes}>
            {QUICK_SIZES.map(sz => (
              <button
                key={sz}
                style={{ ...s.quickSizeBtn, ...(fontSize === sz ? s.quickSizeActive : {}) }}
                onClick={() => setFontSize(sz)}
              >
                {sz}
              </button>
            ))}
          </div>
        </div>

        {/* Style toggles */}
        <div style={s.section}>
          <label style={s.label}>Style</label>
          <div style={s.toggleRow}>
            <ToggleBtn active={bold} onClick={() => setBold(!bold)} title="Bold">
              <FiBold size={13} />
            </ToggleBtn>
            <ToggleBtn active={italic} onClick={() => setItalic(!italic)} title="Italic">
              <FiItalic size={13} />
            </ToggleBtn>
            <ToggleBtn active={underline} onClick={() => setUnderline(!underline)} title="Underline">
              <span style={{ textDecoration: "underline", fontSize: "13px", fontWeight: "600" }}>U</span>
            </ToggleBtn>
            <div style={s.divider} />
            <ToggleBtn active={align === "left"}   onClick={() => setAlign("left")}   title="Align Left">   <FiAlignLeft   size={13} /></ToggleBtn>
            <ToggleBtn active={align === "center"} onClick={() => setAlign("center")} title="Align Center"> <FiAlignCenter size={13} /></ToggleBtn>
            <ToggleBtn active={align === "right"}  onClick={() => setAlign("right")}  title="Align Right">  <FiAlignRight  size={13} /></ToggleBtn>
          </div>
        </div>

        {/* Color */}
        <div style={s.section}>
          <label style={s.label}>Text Color</label>
          <div style={s.colorGrid}>
            {COLORS.map(c => (
              <button
                key={c}
                style={{
                  ...s.colorDot,
                  background: c,
                  ...(color === c ? s.colorDotActive : {}),
                }}
                onClick={() => setColor(c)}
              />
            ))}
            <input
              type="color"
              value={color}
              onChange={e => setColor(e.target.value)}
              style={s.colorPicker}
              title="Custom color"
            />
          </div>
        </div>

        {/* Effects */}
        <div style={s.section}>
          <label style={s.label}>Effects</label>
          <div style={s.effectsRow}>
            <ToggleBtn active={shadow} onClick={() => setShadow(!shadow)} title="Drop shadow">
              <span style={{ fontSize: "11px", fontWeight: "600" }}>Shadow</span>
            </ToggleBtn>
            <ToggleBtn active={stroke} onClick={() => setStroke(!stroke)} title="Stroke outline">
              <span style={{ fontSize: "11px", fontWeight: "600" }}>Outline</span>
            </ToggleBtn>
            <ToggleBtn active={bg} onClick={() => setBg(!bg)} title="Background fill">
              <span style={{ fontSize: "11px", fontWeight: "600" }}>BG Fill</span>
            </ToggleBtn>
          </div>
          {stroke && (
            <div style={s.effectOption}>
              <span style={s.optionLabel}>Stroke color</span>
              <input type="color" value={strokeColor}
                onChange={e => setStrokeColor(e.target.value)} style={s.inlineColorPicker} />
            </div>
          )}
          {bg && (
            <div style={s.effectOption}>
              <span style={s.optionLabel}>BG color</span>
              <input type="color" value={bgColor}
                onChange={e => setBgColor(e.target.value)} style={s.inlineColorPicker} />
            </div>
          )}
        </div>

        {/* Preview */}
        <div style={s.section}>
          <label style={s.label}>Preview</label>
          <div style={s.preview}>
            <span style={{
              fontFamily,
              fontSize: Math.min(fontSize, 36) + "px",
              color,
              fontWeight: bold ? "bold" : "normal",
              fontStyle: italic ? "italic" : "normal",
              textDecoration: underline ? "underline" : "none",
              textAlign: align,
              display: "block",
              textShadow: shadow ? "2px 2px 6px rgba(0,0,0,0.8)" : "none",
              WebkitTextStroke: stroke ? `1px ${strokeColor}` : "none",
              background: bg ? bgColor : "transparent",
              padding: bg ? "2px 6px" : 0,
              borderRadius: bg ? "4px" : 0,
              wordBreak: "break-word",
              overflow: "hidden",
            }}>
              {text || "Preview"}
            </span>
          </div>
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
    display: "flex", justifyContent: "space-between", alignItems: "center",
    padding: "14px 16px 10px", borderBottom: "1px solid var(--rim)", flexShrink: 0,
  },
  title: { fontSize: "13px", fontWeight: "700", color: "var(--txt)", letterSpacing: "-0.01em" },
  addBtn: {
    display: "flex", alignItems: "center", gap: "5px",
    background: "var(--jade)", border: "none",
    color: "var(--ink)", padding: "7px 12px", borderRadius: "8px",
    fontSize: "11px", fontWeight: "700", cursor: "pointer", fontFamily: "inherit",
  },
  scroll: { flex: 1, overflowY: "auto", padding: 0 },
  section: { padding: "12px 16px", borderBottom: "1px solid var(--rim)" },
  label: {
    display: "block", fontSize: "10px", fontWeight: "700",
    color: "var(--txt3)", textTransform: "uppercase",
    letterSpacing: "0.1em", marginBottom: "8px",
  },
  textarea: {
    width: "100%", background: "var(--surface2)", border: "1px solid var(--rim2)",
    borderRadius: "8px", color: "var(--txt)", padding: "8px 10px",
    fontFamily: "inherit", fontSize: "13px", resize: "vertical",
    outline: "none", lineHeight: "1.5",
  },
  select: {
    width: "100%", background: "var(--surface2)", border: "1px solid var(--rim2)",
    borderRadius: "8px", color: "var(--txt)", padding: "8px 10px",
    fontFamily: "inherit", fontSize: "12px", cursor: "pointer", outline: "none",
  },
  slider: { width: "100%", accentColor: "var(--jade)", cursor: "pointer", marginBottom: "8px" },
  quickSizes: { display: "flex", gap: "4px", flexWrap: "wrap" },
  quickSizeBtn: {
    background: "var(--surface2)", border: "1px solid var(--rim)",
    color: "var(--txt3)", padding: "3px 7px", borderRadius: "5px",
    fontSize: "10px", fontWeight: "700", cursor: "pointer", fontFamily: "inherit",
  },
  quickSizeActive: { background: "var(--jade-ghost)", border: "1px solid var(--jade)", color: "var(--jade)" },
  toggleRow: { display: "flex", gap: "4px", flexWrap: "wrap", alignItems: "center" },
  toggleBtn: {
    display: "flex", alignItems: "center", justifyContent: "center",
    width: "32px", height: "32px",
    background: "var(--surface2)", border: "1px solid var(--rim)",
    color: "var(--txt2)", borderRadius: "7px",
    cursor: "pointer", fontFamily: "inherit", flexShrink: 0,
    transition: "all 0.1s",
  },
  toggleActive: { background: "var(--jade-ghost)", border: "1px solid rgba(0,232,122,0.4)", color: "var(--jade)" },
  divider: { width: "1px", height: "24px", background: "var(--rim2)", margin: "0 2px" },
  colorGrid: { display: "flex", flexWrap: "wrap", gap: "6px", alignItems: "center" },
  colorDot: {
    width: "22px", height: "22px", borderRadius: "50%",
    border: "2px solid transparent", cursor: "pointer", flexShrink: 0,
    transition: "transform 0.1s",
  },
  colorDotActive: { border: "2px solid var(--jade)", transform: "scale(1.2)" },
  colorPicker: {
    width: "22px", height: "22px", borderRadius: "50%",
    border: "2px solid var(--rim2)", cursor: "pointer",
    padding: 0, background: "none", flexShrink: 0,
  },
  effectsRow: { display: "flex", gap: "6px", flexWrap: "wrap" },
  effectOption: { display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: "8px" },
  optionLabel: { fontSize: "11px", color: "var(--txt3)" },
  inlineColorPicker: {
    width: "32px", height: "22px", borderRadius: "6px",
    border: "1px solid var(--rim2)", cursor: "pointer", padding: 0,
  },
  preview: {
    background: "#2a2a2a", borderRadius: "8px",
    padding: "12px 14px", minHeight: "50px",
    display: "flex", alignItems: "center",
    border: "1px solid var(--rim)",
    overflow: "hidden",
  },
};
