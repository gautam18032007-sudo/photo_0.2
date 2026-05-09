import { useEffect, useState } from "react";
import GlassPanel from "../ui/GlassPanel";

export default function SettingsPanel() {
  const [autoSave, setAutoSave] = useState(true);
  const [snapToGrid, setSnapToGrid] = useState(true);
  const [frameRate, setFrameRate] = useState("30");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem("editor_settings");
      if (raw) {
        const parsed = JSON.parse(raw);
        setAutoSave(parsed.autoSave ?? true);
        setSnapToGrid(parsed.snapToGrid ?? true);
        setFrameRate(parsed.frameRate || "30");
      }
    } catch {}
  }, []);

  useEffect(() => {
    localStorage.setItem("editor_settings", JSON.stringify({ autoSave, snapToGrid, frameRate }));
  }, [autoSave, snapToGrid, frameRate]);

  const save = () => {
    localStorage.setItem("editor_settings", JSON.stringify({ autoSave, snapToGrid, frameRate }));
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <GlassPanel title="Workspace Settings">
      <div className="control-row">
        <label>Auto Save</label>
        <input type="checkbox" checked={autoSave} onChange={(e) => setAutoSave(e.target.checked)} />
      </div>
      <div className="control-row">
        <label>Snap to Grid</label>
        <input type="checkbox" checked={snapToGrid} onChange={(e) => setSnapToGrid(e.target.checked)} />
      </div>
      <div className="control-row">
        <label>Frame Rate</label>
        <select value={frameRate} onChange={(e) => setFrameRate(e.target.value)}>
          <option value="24">24 fps</option>
          <option value="30">30 fps</option>
          <option value="60">60 fps</option>
        </select>
      </div>
      <button className="primary-btn" onClick={save}>Save Settings</button>
      {saved && <p className="muted" style={{ color: "var(--brand)" }}>Settings saved!</p>}
    </GlassPanel>
  );
}
