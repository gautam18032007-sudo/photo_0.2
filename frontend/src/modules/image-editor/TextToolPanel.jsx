import GlassPanel from "../ui/GlassPanel";

export default function TextToolPanel() {
  return (
    <GlassPanel title="Text Tool">
      <textarea rows={3} placeholder="Add text..." />
      <div className="control-row">
        <label>Font Size</label>
        <input type="range" min="8" max="96" defaultValue="24" />
      </div>
    </GlassPanel>
  );
}
