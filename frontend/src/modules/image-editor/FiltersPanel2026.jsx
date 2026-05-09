import GlassPanel from "../ui/GlassPanel";

export default function FiltersPanel2026() {
  return (
    <GlassPanel title="Filters Panel">
      <div className="control-row">
        <label>Brightness</label>
        <input type="range" min="0" max="200" defaultValue="100" />
      </div>
      <div className="control-row">
        <label>Contrast</label>
        <input type="range" min="0" max="200" defaultValue="100" />
      </div>
    </GlassPanel>
  );
}
