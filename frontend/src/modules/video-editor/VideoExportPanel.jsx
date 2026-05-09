import { useState } from "react";
import GlassPanel from "../ui/GlassPanel";
import { createExport } from "../../services/advancedService";

export default function VideoExportPanel({ projectId = null }) {
  const [codec, setCodec] = useState("h264");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const exportVideo = async () => {
    if (!projectId) {
      setError("No project selected");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const res = await createExport(projectId, "mp4", "youtube_1080p", { codec });
      setResult(res.data);
    } catch (err) {
      setError(err.response?.data?.detail || err.friendlyMessage || "Video export failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <GlassPanel title="Video Export Panel">
      <div className="control-row">
        <label>Codec</label>
        <select value={codec} onChange={(e) => setCodec(e.target.value)}>
          <option value="h264">H.264</option>
          <option value="h265">H.265</option>
          <option value="prores">ProRes</option>
        </select>
      </div>
      <button className="primary-btn" disabled={loading} onClick={exportVideo}>{loading ? "Exporting..." : "Export Video"}</button>
      {result && <p className="muted">Export ready: {result.export_path}</p>}
      {error && <p className="muted">{error}</p>}
    </GlassPanel>
  );
}
