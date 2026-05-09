import GlassPanel from "../ui/GlassPanel";

export default function CropPanel() {
  return (
    <GlassPanel title="Crop Panel">
      <div className="control-row">
        <label>Aspect Ratio</label>
        <select defaultValue="free">
          <option value="free">Free</option>
          <option value="1:1">1:1</option>
          <option value="16:9">16:9</option>
          <option value="4:5">4:5</option>
        </select>
      </div>
      <button className="primary-btn">Apply Crop</button>
    </GlassPanel>
  );
}
