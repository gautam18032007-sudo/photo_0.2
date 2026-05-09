import { useState } from "react";
import GlassPanel from "../ui/GlassPanel";

export default function TrimControlsPanel({ onTrimChange }) {
  const [inPoint, setInPoint] = useState(10);
  const [outPoint, setOutPoint] = useState(90);

  const update = (next) => {
    const payload = { inPoint, outPoint, ...next };
    onTrimChange?.(payload);
  };

  return (
    <GlassPanel title="Trim Controls">
      <div className="control-row">
        <label>In Point: {inPoint}%</label>
        <input type="range" min="0" max="100" value={inPoint} onChange={(e) => { const value = Number(e.target.value); setInPoint(value); update({ inPoint: value }); }} />
      </div>
      <div className="control-row">
        <label>Out Point: {outPoint}%</label>
        <input type="range" min="0" max="100" value={outPoint} onChange={(e) => { const value = Number(e.target.value); setOutPoint(value); update({ outPoint: value }); }} />
      </div>
      <button className="primary-btn" onClick={() => onTrimChange?.({ inPoint, outPoint, apply: true })}>Apply Trim</button>
    </GlassPanel>
  );
}
