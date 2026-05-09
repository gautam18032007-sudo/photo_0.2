import GlassPanel from "../ui/GlassPanel";

export default function DrawToolPanel() {
  return (
    <GlassPanel title="Draw Tool">
      <div className="control-row">
        <label>Brush Size</label>
        <input type="range" min="1" max="50" defaultValue="8" />
      </div>
      <div className="control-row">
        <label>Opacity</label>
        <input type="range" min="1" max="100" defaultValue="90" />
      </div>
    </GlassPanel>
  );
}
