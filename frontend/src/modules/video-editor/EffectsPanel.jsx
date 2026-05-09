import GlassPanel from "../ui/GlassPanel";

export default function EffectsPanel() {
  return (
    <GlassPanel title="Effects Panel">
      <div className="tag-row">
        <button className="pill">Color Grade</button>
        <button className="pill">Stabilize</button>
        <button className="pill">Speed Ramp</button>
      </div>
    </GlassPanel>
  );
}
