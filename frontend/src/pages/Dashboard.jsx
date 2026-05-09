import "../styles/dashboard.css";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { getProjects, createProject } from "../services/editorService";
import ModernDashboard from "../modules/dashboard/ModernDashboard";

export default function Dashboard() {
  const nav = useNavigate();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadProjects();
  }, []);

  const loadProjects = async () => {
    setLoading(true);
    try {
      const res = await getProjects();
      setProjects(Array.isArray(res.data) ? res.data : (res.data?.projects || []));
    } catch (e) {
      console.log("Could not load projects");
    } finally {
      setLoading(false);
    }
  };

  const handleNewProject = async (type) => {
    try {
      const res = await createProject(
        `${type.charAt(0).toUpperCase() + type.slice(1)} Project`,
        type,
        "manual"
      );
      nav(`/editor?project=${res.data.id}`);
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="workspace-page dashboard-only">
      <main className="workspace-main">
        <section className="workspace-content">
          <ModernDashboard onCreateProject={handleNewProject} />
          <motion.section
            className="glass-panel"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <header className="glass-panel-header">
              <h3>Recent Projects</h3>
            </header>
            <div className="glass-panel-body">
              {loading && <p className="muted">Loading projects...</p>}
              {!loading && projects.length === 0 && (
                <p className="muted">No projects yet. Start one from the cards above.</p>
              )}
              <div className="list">
                {projects.map((project) => (
                  <button
                    key={project.id}
                    className="list-item"
                    onClick={() => nav(`/editor?project=${project.id}`)}
                  >
                    <strong>{project.name}</strong>
                    <span>{project.mode}</span>
                  </button>
                ))}
              </div>
            </div>
          </motion.section>
        </section>
      </main>
    </div>
  );
}
