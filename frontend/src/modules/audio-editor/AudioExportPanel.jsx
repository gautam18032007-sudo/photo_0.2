import { useState } from "react";
import GlassPanel from "../ui/GlassPanel";
import { createExport } from "../../services/advancedService";

export default function AudioExportPanel({ projectId = null }) {
  const [format, setFormat] = useState("wav");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const exportAudio = async () => {
    if (!projectId) {
      setError("No project selected");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const res = await createExport(projectId, format, "audio_export");
      setResult(res.data);
    } catch (err) {
      setError(err.response?.data?.detail || err.friendlyMessage || "Audio export failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <GlassPanel title="Audio Export Panel">
      <div className="control-row">
        <label>Format</label>
        <select value={format} onChange={(e) => setFormat(e.target.value)}>
          <option value="wav">WAV</option>
          <option value="mp3">MP3</option>
          <option value="flac">FLAC</option>
        </select>
      </div>
      <button className="primary-btn" disabled={loading} onClick={exportAudio}>{loading ? "Exporting..." : "Export Audio"}</button>
      {result && <p className="muted">Audio exported: {result.export_path}</p>}
      {error && <p className="muted">{error}</p>}
    </GlassPanel>
  );
}
