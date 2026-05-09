import GlassPanel from "../ui/GlassPanel";

export default function ImageExportPanel2026() {
  return (
    <GlassPanel title="Export Panel">
      <div className="control-row">
        <label>Format</label>
        <select defaultValue="png">
          <option value="png">PNG</option>
          <option value="jpg">JPG</option>
          <option value="webp">WEBP</option>
        </select>
      </div>
      <button className="primary-btn">Export Image</button>
    </GlassPanel>
  );
}
