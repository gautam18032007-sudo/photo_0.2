import GlassPanel from "../ui/GlassPanel";

export function WaveformPanel() {
  return (
    <GlassPanel title="Waveform">
      <div className="waveform-placeholder" />
    </GlassPanel>
  );
}

export function AudioTimelinePanel() {
  return (
    <GlassPanel title="Audio Timeline">
      <div className="timeline-track">Voice Track</div>
      <div className="timeline-track">FX Track</div>
    </GlassPanel>
  );
}

export function AudioControlsPanel() {
  return (
    <GlassPanel title="Audio Controls">
      <div className="control-row">
        <label>Volume</label>
        <input type="range" min="0" max="100" defaultValue="70" />
      </div>
      <div className="control-row">
        <label>Balance</label>
        <input type="range" min="-100" max="100" defaultValue="0" />
      </div>
    </GlassPanel>
  );
}

export function EffectsPanel() {
  return (
    <GlassPanel title="Effects">
      <div className="tag-row">
        <button className="pill">Compressor</button>
        <button className="pill">EQ</button>
        <button className="pill">Noise Gate</button>
      </div>
    </GlassPanel>
  );
}
