import { useState } from "react";
import GlassPanel from "../ui/GlassPanel";

export default function VolumeControlsPanel({ onVolumeChange }) {
  const [masterGain, setMasterGain] = useState(75);
  const [limiter, setLimiter] = useState(45);

  const emit = (next) => onVolumeChange?.({ masterGain, limiter, ...next });

  return (
    <GlassPanel title="Volume Controls">
      <div className="control-row">
        <label>Master Gain: {masterGain}</label>
        <input type="range" min="0" max="100" value={masterGain} onChange={(e) => { const value = Number(e.target.value); setMasterGain(value); emit({ masterGain: value }); }} />
      </div>
      <div className="control-row">
        <label>Limiter: {limiter}</label>
        <input type="range" min="0" max="100" value={limiter} onChange={(e) => { const value = Number(e.target.value); setLimiter(value); emit({ limiter: value }); }} />
      </div>
    </GlassPanel>
  );
}
