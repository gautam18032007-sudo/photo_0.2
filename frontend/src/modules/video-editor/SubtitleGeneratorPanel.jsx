import { useState } from "react";
import GlassPanel from "../ui/GlassPanel";
import API from "../../services/api";

export default function SubtitleGeneratorPanel({ fileId = null }) {
  const [language, setLanguage] = useState("auto");
  const [burnIn, setBurnIn] = useState(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const generate = async () => {
    if (!fileId) {
      setError("No file selected");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const res = await API.post("/subtitles/generate", { file_id: fileId, language, burn_in: burnIn });
      setResult(res.data);
    } catch (err) {
      setError(err.response?.data?.detail || err.friendlyMessage || "Subtitle generation failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <GlassPanel title="Subtitle Generator">
      <div className="control-row">
        <label>Language</label>
        <select value={language} onChange={(e) => setLanguage(e.target.value)}>
          <option value="auto">Auto</option>
          <option value="en">English</option>
          <option value="hi">Hindi</option>
          <option value="es">Spanish</option>
          <option value="fr">French</option>
          <option value="de">German</option>
        </select>
      </div>
      <div className="control-row">
        <label>Burn subtitles into video</label>
        <input type="checkbox" checked={burnIn} onChange={(e) => setBurnIn(e.target.checked)} />
      </div>
      <button className="primary-btn" disabled={loading} onClick={generate}>{loading ? "Generating..." : "Generate Subtitles"}</button>
      {result && <p className="muted">{result.message} <a href={result.subtitle_path} target="_blank" rel="noreferrer">{result.subtitle_path}</a></p>}
      {error && <p className="muted">{error}</p>}
    </GlassPanel>
  );
}
