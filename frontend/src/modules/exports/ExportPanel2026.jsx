import { useState } from "react";
import GlassPanel from "../ui/GlassPanel";
import { createExport, oneClickConvert } from "../../services/advancedService";

export default function ExportPanel2026({ projectId = null, fileId = null }) {
  const [preset, setPreset] = useState("4k");
  const [format, setFormat] = useState("mp4");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const queueExport = async () => {
    if (!projectId) { setError("No project selected"); return; }
    setLoading(true); setError("");
    try {
      const res = await createExport(projectId, format, preset);
      setResult(res.data);
    } catch (err) {
      setError(err.response?.data?.detail || err.friendlyMessage || "Export failed");
    } finally { setLoading(false); }
  };

  const convertAll = async () => {
    if (!projectId) { setError("No project selected"); return; }
    setLoading(true); setError("");
    try {
      const res = await oneClickConvert(projectId, ["youtube", "instagram_reel", "youtube_shorts"], fileId);
      setResult({ export_path: `Created ${res.data?.jobs?.length || 0} conversion jobs.` });
    } catch (err) {
      setError(err.response?.data?.detail || err.friendlyMessage || "Conversion failed");
    } finally { setLoading(false); }
  };

  return (
    <GlassPanel title="Export Panel">
      <div className="control-row">
        <label>Preset</label>
        <select value={preset} onChange={(e) => setPreset(e.target.value)}>
          <option value="4k">4K Creator</option>
          <option value="youtube_1080p">1080p Web</option>
          <option value="instagram_reel_9_16">Vertical Story / Reel</option>
        </select>
      </div>
      <div className="control-row">
        <label>Format</label>
        <select value={format} onChange={(e) => setFormat(e.target.value)}>
          <option value="mp4">MP4</option>
          <option value="mov">MOV</option>
          <option value="wav">WAV</option>
          <option value="gif">GIF</option>
        </select>
      </div>
      <button className="primary-btn" onClick={queueExport} disabled={loading}>{loading ? "Working..." : "Queue Export"}</button>
      <button className="pill" onClick={convertAll} style={{ marginLeft: 8 }}>One-Click: YouTube + Reel + Shorts</button>
      {result && <p className="muted">Export ready: {result.export_path}</p>}
      {error && <p className="muted">{error}</p>}
    </GlassPanel>
  );
}
