import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getProjects } from "../services/editorService";

export default function ProjectSwitcher({ currentProject = null }) {
  const [projects, setProjects] = useState([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const ref = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    setLoading(true);
    getProjects()
      .then((res) => setProjects(res.data?.projects || res.data || []))
      .catch(() => setProjects([]))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    const handle = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", handle);
    return () => document.removeEventListener("mousedown", handle);
  }, []);

  return (
    <div ref={ref} style={{ position: "relative" }}>
      <button className="pill" onClick={() => setOpen((v) => !v)}>{currentProject?.name || currentProject?.project_name || "Select Project"}</button>
      {open && (
        <div style={{ position: "absolute", top: "110%", right: 0, minWidth: 220, background: "var(--surface)", border: "1px solid var(--border)", color: "var(--text)", borderRadius: 12, padding: 8, zIndex: 1000 }}>
          {loading && <p className="muted">Loading...</p>}
          {!loading && projects.length === 0 && <p className="muted">No projects</p>}
          {projects.map((p) => (
            <button key={p.id} className="pill" style={{ width: "100%", marginBottom: 6 }} onClick={() => { setOpen(false); navigate(`/editor?project=${p.id}`); }}>
              {p.name || p.project_name || `Project ${p.id}`}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
