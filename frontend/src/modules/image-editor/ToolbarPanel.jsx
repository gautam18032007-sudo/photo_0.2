import GlassPanel from "../ui/GlassPanel";

export default function ToolbarPanel() {
  return (
    <GlassPanel title="Toolbar">
      <div className="tag-row">
        <button className="pill">Select</button>
        <button className="pill">Crop</button>
        <button className="pill">Text</button>
        <button className="pill">Draw</button>
      </div>
    </GlassPanel>
  );
}
