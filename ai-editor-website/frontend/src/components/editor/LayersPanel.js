import { useState } from "react";
import {
  FiEye, FiEyeOff, FiLock, FiUnlock, FiTrash2,
  FiType, FiPenTool, FiSquare, FiCircle, FiImage, FiMinus,
  FiLayers,
} from "react-icons/fi";

const TYPE_ICONS = {
  "i-text": FiType,
  text:     FiType,
  path:     FiPenTool,
  rect:     FiSquare,
  circle:   FiCircle,
  triangle: FiSquare,
  image:    FiImage,
  line:     FiMinus,
};

const TYPE_COLORS = {
  "i-text": "#38C4FF",
  text:     "#38C4FF",
  path:     "#C084FC",
  rect:     "#F5C842",
  circle:   "#00E87A",
  triangle: "#FB923C",
  image:    "#F472B6",
  line:     "#7FA896",
};

export default function LayersPanel({
  layers = [],
  onVisibilityToggle,
  onLockToggle,
  onDelete,
  onSelect,
}) {
  const [selectedId, setSelectedId] = useState(null);

  const handleSelect = (layer) => {
    setSelectedId(layer.id);
    onSelect?.(layer);
  };

  const LayerRow = ({ layer }) => {
    const isSelected = selectedId === layer.id;
    const Icon = TYPE_ICONS[layer.type] || FiSquare;
    const iconColor = TYPE_COLORS[layer.type] || "var(--txt3)";

    return (
      <div
        style={{
          ...s.row,
          ...(isSelected ? s.rowSelected : {}),
          ...(layer.visible === false ? s.rowHidden : {}),
        }}
        onClick={() => handleSelect(layer)}
      >
        {/* Type icon */}
        <div style={{ ...s.typeIcon, color: iconColor }}>
          <Icon size={12} />
        </div>

        {/* Name */}
        <div style={s.name} title={layer.name}>
          {layer.name}
        </div>
        <div style={s.typeTag}>{layer.type}</div>

        {/* Actions */}
        <div style={s.actions} onClick={e => e.stopPropagation()}>
          <button
            style={s.actionBtn}
            title={layer.visible === false ? "Show" : "Hide"}
            onClick={() => onVisibilityToggle?.(layer)}
          >
            {layer.visible === false ? <FiEyeOff size={11} /> : <FiEye size={11} />}
          </button>
          <button
            style={s.actionBtn}
            title={layer.locked ? "Unlock" : "Lock"}
            onClick={() => onLockToggle?.(layer)}
          >
            {layer.locked ? <FiLock size={11} /> : <FiUnlock size={11} />}
          </button>
          <button
            style={{ ...s.actionBtn, ...s.deleteBtn }}
            title="Delete layer"
            onClick={() => onDelete?.(layer)}
          >
            <FiTrash2 size={11} />
          </button>
        </div>
      </div>
    );
  };

  return (
    <div style={s.panel}>
      <div style={s.header}>
        <span style={s.title}>Layers</span>
        <span style={s.count}>{layers.length}</span>
      </div>

      <div style={s.body}>
        {layers.length === 0 ? (
          <div style={s.empty}>
            <FiLayers size={28} style={{ color: "var(--txt3)", marginBottom: "8px" }} />
            <p style={s.emptyText}>No layers yet</p>
            <p style={s.emptySub}>Add text, shapes or drawings</p>
          </div>
        ) : (
          <div style={s.list}>
            {layers.map((layer, i) => (
              <LayerRow key={layer.id || i} layer={layer} />
            ))}
          </div>
        )}
      </div>

      {layers.length > 0 && (
        <div style={s.footer}>
          <span style={s.footerText}>{layers.length} object{layers.length !== 1 ? "s" : ""}</span>
          <span style={s.footerHint}>Click to select · Use toolbar to delete</span>
        </div>
      )}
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
    display: "flex", alignItems: "center", gap: "8px",
    padding: "14px 16px 10px",
    borderBottom: "1px solid var(--rim)", flexShrink: 0,
  },
  title: { fontSize: "13px", fontWeight: "700", color: "var(--txt)", flex: 1 },
  count: {
    background: "var(--surface3)", color: "var(--txt3)",
    fontSize: "10px", fontWeight: "700", padding: "2px 7px",
    borderRadius: "100px", border: "1px solid var(--rim2)",
  },
  body: { flex: 1, overflowY: "auto" },
  empty: {
    display: "flex", flexDirection: "column", alignItems: "center",
    justifyContent: "center", height: "180px", gap: "4px",
  },
  emptyText: { fontSize: "13px", fontWeight: "600", color: "var(--txt3)" },
  emptySub: { fontSize: "11px", color: "var(--txt3)", opacity: 0.6 },
  list: { padding: "6px 8px", display: "flex", flexDirection: "column", gap: "2px" },
  row: {
    display: "flex", alignItems: "center", gap: "6px",
    padding: "7px 8px", borderRadius: "8px",
    cursor: "pointer", transition: "background 0.1s",
    border: "1px solid transparent",
  },
  rowSelected: {
    background: "var(--jade-ghost)",
    border: "1px solid rgba(0,232,122,0.25)",
  },
  rowHidden: { opacity: 0.45 },
  typeIcon: {
    width: "22px", height: "22px", flexShrink: 0,
    display: "flex", alignItems: "center", justifyContent: "center",
    background: "var(--surface2)", borderRadius: "5px",
    border: "1px solid var(--rim)",
  },
  name: {
    flex: 1, fontSize: "12px", fontWeight: "500", color: "var(--txt)",
    overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
  },
  typeTag: {
    fontSize: "9px", fontWeight: "700", color: "var(--txt3)",
    textTransform: "uppercase", letterSpacing: "0.06em",
    flexShrink: 0,
  },
  actions: { display: "flex", gap: "2px", flexShrink: 0 },
  actionBtn: {
    display: "flex", alignItems: "center", justifyContent: "center",
    width: "22px", height: "22px",
    background: "transparent", border: "1px solid transparent",
    borderRadius: "5px", color: "var(--txt3)",
    cursor: "pointer", transition: "all 0.1s",
    flexShrink: 0,
  },
  deleteBtn: {
    color: "var(--coral)",
  },
  footer: {
    padding: "8px 16px",
    borderTop: "1px solid var(--rim)", flexShrink: 0,
    display: "flex", flexDirection: "column", gap: "2px",
  },
  footerText: { fontSize: "11px", color: "var(--txt2)", fontWeight: "600" },
  footerHint: { fontSize: "10px", color: "var(--txt3)" },
};
