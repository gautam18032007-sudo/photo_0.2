import { useEffect, useState } from "react";
import GlassPanel from "../ui/GlassPanel";
import { getTemplates } from "../../services/advancedService";

export default function TemplatePanel() {
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    getTemplates()
      .then((res) => { setTemplates(res.data?.templates || []); setError(""); })
      .catch(() => setError("Templates load failed"))
      .finally(() => setLoading(false));
  }, []);

  return (
    <GlassPanel title="Templates">
      {loading && <p className="muted">Loading templates...</p>}
      {error && <p className="muted">{error}</p>}
      <div className="template-grid">
        {templates.map((t) => (
          <button key={t.id} className="template-item" onClick={() => setSelected(t)}>{t.template_name}</button>
        ))}
      </div>
      {selected && (
        <div className="glass-panel-body">
          <strong>{selected.template_name}</strong>
          <p className="muted">{selected.template_type}</p>
          <button className="primary-btn">Apply Template</button>
        </div>
      )}
    </GlassPanel>
  );
}
