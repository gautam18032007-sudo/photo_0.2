import { useState } from "react";
import {
  FiMousePointer, FiType, FiPenTool, FiSquare,
  FiCircle, FiMinus, FiLayers, FiSliders,
  FiDownload, FiRotateCcw, FiRotateCw,
  FiZoomIn, FiZoomOut, FiMaximize2,
  FiTrash2, FiMove, FiTriangle
} from "react-icons/fi";
import { MdFlip } from "react-icons/md";

const TOOLS = [
  { id: "select",   icon: FiMousePointer, label: "Select",    group: "basic"   },
  { id: "pan",      icon: FiMove,         label: "Pan",       group: "basic"   },
  { id: "draw",     icon: FiPenTool,      label: "Draw",      group: "create"  },
  { id: "rect",     icon: FiSquare,       label: "Rect",      group: "shapes"  },
  { id: "circle",   icon: FiCircle,       label: "Circle",    group: "shapes"  },
  { id: "triangle", icon: FiTriangle,     label: "Triangle",  group: "shapes"  },
  { id: "line",     icon: FiMinus,        label: "Line",      group: "shapes"  },
];

// Panel toggles — these open the right sidebar panels
const PANELS = [
  { id: "text",   icon: FiType,     label: "Text"    },
  { id: "draw",   icon: FiPenTool,  label: "Brush"   },
  { id: "filter", icon: FiSliders,  label: "Filters" },
  { id: "layers", icon: FiLayers,   label: "Layers"  },
  { id: "export", icon: FiDownload, label: "Export"  },
];

export default function Toolbar({
  activeTool,
  activePanel,
  onToolChange,
  onAction,
  onPanelToggle,
  canUndo = false,
  canRedo = false,
  zoom = 1,
}) {
  const [hovered, setHovered] = useState(null);

  const ToolBtn = ({ id, icon: Icon, label, isActive, onClick, disabled }) => (
    <button
      title={label}
      disabled={disabled}
      onClick={onClick}
      onMouseEnter={() => setHovered(id)}
      onMouseLeave={() => setHovered(null)}
      style={{
        ...s.btn,
        ...(isActive ? s.btnActive : {}),
        ...(disabled ? s.btnDisabled : {}),
        ...(hovered === id && !isActive && !disabled ? s.btnHover : {}),
      }}
    >
      <Icon size={15} />
      <span style={s.btnLabel}>{label}</span>
    </button>
  );

  const Div = () => <div style={s.divider} />;

  return (
    <div style={s.bar}>

      {/* ── Selection / Pan ── */}
      {TOOLS.filter(t => t.group === "basic").map(t => (
        <ToolBtn key={t.id} {...t} icon={t.icon}
          isActive={activeTool === t.id}
          onClick={() => onToolChange(t.id)} />
      ))}

      <Div />

      {/* ── Draw mode ── */}
      {TOOLS.filter(t => t.group === "create").map(t => (
        <ToolBtn key={t.id} {...t} icon={t.icon}
          isActive={activeTool === t.id}
          onClick={() => onToolChange(t.id)} />
      ))}

      <Div />

      {/* ── Shape insert ── */}
      {TOOLS.filter(t => t.group === "shapes").map(t => (
        <ToolBtn key={t.id} {...t} icon={t.icon}
          isActive={activeTool === t.id}
          onClick={() => onToolChange(t.id)} />
      ))}

      <Div />

      {/* ── Undo / Redo ── */}
      <ToolBtn id="undo" icon={FiRotateCcw} label="Undo"
        disabled={!canUndo} onClick={() => onAction("undo")} />
      <ToolBtn id="redo" icon={FiRotateCw}  label="Redo"
        disabled={!canRedo} onClick={() => onAction("redo")} />

      <Div />

      {/* ── Object ops ── */}
      <ToolBtn id="flipH"  icon={MdFlip}     label="Flip H" onClick={() => onAction("flipH")} />
      <ToolBtn id="flipV"  icon={MdFlip}     label="Flip V" onClick={() => onAction("flipV")} />
      <ToolBtn id="delete" icon={FiTrash2}   label="Delete" onClick={() => onAction("delete")} />

      <Div />

      {/* ── Zoom ── */}
      <ToolBtn id="zoomIn"    icon={FiZoomIn}    label="Zoom +" onClick={() => onAction("zoomIn")} />
      <div style={s.zoomPill}>{Math.round(zoom * 100)}%</div>
      <ToolBtn id="zoomOut"   icon={FiZoomOut}   label="Zoom -" onClick={() => onAction("zoomOut")} />
      <ToolBtn id="zoomReset" icon={FiMaximize2} label="Fit"    onClick={() => onAction("zoomReset")} />

      {/* ── Spacer ── */}
      <div style={{ flex: 1 }} />

      {/* ── Panel toggles (right side) ── */}
      <div style={s.panelGroup}>
        {PANELS.map(p => (
          <ToolBtn
            key={p.id}
            id={`panel-${p.id}`}
            icon={p.icon}
            label={p.label}
            isActive={activePanel === p.id}
            onClick={() => onPanelToggle?.(p.id)}
          />
        ))}
      </div>
    </div>
  );
}

const s = {
  bar: {
    display: "flex",
    alignItems: "center",
    gap: "2px",
    padding: "6px 10px",
    background: "var(--surface2)",
    borderBottom: "1px solid var(--rim)",
    flexShrink: 0,
    overflowX: "auto",
    overflowY: "hidden",
    scrollbarWidth: "none",
  },
  btn: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "3px",
    padding: "6px 9px",
    background: "transparent",
    border: "1px solid transparent",
    borderRadius: "8px",
    color: "var(--txt2)",
    cursor: "pointer",
    fontFamily: "inherit",
    transition: "all 0.12s",
    flexShrink: 0,
    minWidth: "40px",
  },
  btnActive: {
    background: "var(--jade-ghost)",
    border: "1px solid rgba(0,232,122,0.35)",
    color: "var(--jade)",
  },
  btnHover: {
    background: "var(--surface3)",
    border: "1px solid var(--rim2)",
    color: "var(--txt)",
  },
  btnDisabled: {
    opacity: 0.28,
    cursor: "not-allowed",
  },
  btnLabel: {
    fontSize: "9px",
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: "0.04em",
    lineHeight: 1,
  },
  divider: {
    width: "1px",
    height: "26px",
    background: "var(--rim2)",
    margin: "0 3px",
    flexShrink: 0,
  },
  zoomPill: {
    fontSize: "11px",
    color: "var(--txt3)",
    fontWeight: "700",
    minWidth: "36px",
    textAlign: "center",
    letterSpacing: "0.02em",
    padding: "0 2px",
  },
  panelGroup: {
    display: "flex",
    gap: "2px",
    borderLeft: "1px solid var(--rim2)",
    paddingLeft: "8px",
    marginLeft: "4px",
  },
};
