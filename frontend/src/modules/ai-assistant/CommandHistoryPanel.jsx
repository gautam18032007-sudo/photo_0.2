import { useEffect, useState } from "react";
import GlassPanel from "../ui/GlassPanel";
import { aiHistory } from "../../services/advancedService";

export default function CommandHistoryPanel({ projectId = null }) {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    aiHistory(projectId)
      .then((res) => {
        if (!mounted) return;
        setHistory(res.data?.history || []);
        setError("");
      })
      .catch(() => mounted && setError("Could not load command history."))
      .finally(() => mounted && setLoading(false));
    return () => { mounted = false; };
  }, [projectId]);

  return (
    <GlassPanel title="Command History">
      <div className="list">
        {loading && <p className="muted">Loading commands...</p>}
        {!loading && error && <p className="muted">{error}</p>}
        {!loading && !error && history.length === 0 && <p className="muted">No commands yet.</p>}
        {!loading && !error && history.map((item) => (
          <div key={item.id} className="list-item"><strong>{item.command}</strong><span>{item.action}</span></div>
        ))}
      </div>
    </GlassPanel>
  );
}
