import { useEffect, useMemo, useState } from "react";
import GlassPanel from "../ui/GlassPanel";
import { useApp } from "../../context/AppContext";
import { getUserFiles } from "../../services/editorService";

const filters = ["all", "video", "audio", "image"];

export default function MediaLibraryPanel({ onSelectFile = null }) {
  const [files, setFiles] = useState([]);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const { setCurrentFile } = useApp();

  useEffect(() => {
    let mounted = true;
    getUserFiles()
      .then((res) => {
        if (!mounted) return;
        setFiles(res.data?.files || res.data || []);
        setError("");
      })
      .catch(() => mounted && setError("Media library load nahi ho payi."))
      .finally(() => mounted && setLoading(false));
    return () => { mounted = false; };
  }, []);

  const filteredFiles = useMemo(() => {
    if (filter === "all") return files;
    return files.filter((f) => String(f.file_type || "").toLowerCase().includes(filter));
  }, [files, filter]);

  return (
    <GlassPanel title="Media Library">
      <div className="tag-row">
        {filters.map((item) => (
          <button key={item} className={`pill ${filter === item ? "active" : ""}`} onClick={() => setFilter(item)}>
            {item.charAt(0).toUpperCase() + item.slice(1)}
          </button>
        ))}
      </div>
      <ul className="list">
        {loading && <p className="muted">Loading media...</p>}
        {!loading && error && <p className="muted">{error}</p>}
        {!loading && !error && filteredFiles.length === 0 && <p className="muted">No media files yet.</p>}
        {!loading && !error && filteredFiles.map((f) => (
          <li key={f.id || f.filename} className="list-item" onClick={() => { setCurrentFile(f); onSelectFile?.(f); }} style={{ cursor: "pointer" }}>
            <strong>{f.original_name || f.filename}</strong>
            <span>{f.file_type}</span>
          </li>
        ))}
      </ul>
    </GlassPanel>
  );
}
