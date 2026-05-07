import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import { getProjects, createProject } from "../services/editorService";
import "../styles/dashboard.css";

export default function Dashboard() {
  const nav = useNavigate();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadProjects();
  }, []);

  const loadProjects = async () => {
    setLoading(true);
    try {
      const res = await getProjects();
      setProjects(res.data || []);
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

  const projectTypes = [
    {
      icon: "🎬",
      title: "Full Editor",
      desc: "Complete creative suite",
      type: "image",
      color: "#3bd087"
    },
    {
      icon: "🖼️",
      title: "Image Editor",
      desc: "Enhance & retouch images",
      type: "image",
      color: "#ff7a5c"
    },
    {
      icon: "🎥",
      title: "Video Editor",
      desc: "Edit & stabilize videos",
      type: "video",
      color: "#38c4ff"
    },
    {
      icon: "🎤",
      title: "Audio Studio",
      desc: "Enhance & clone voices",
      type: "audio",
      color: "#f5c842"
    },
  ];

  return (
    <div className="dashboard-page">
      <Navbar />
      
      <div className="dashboard-container">
        <div className="dashboard-header">
          <h1>Welcome Back! 👋</h1>
          <p>Create something amazing with AI-powered editing</p>
        </div>

        {/* New Project Section */}
        <section className="dashboard-section">
          <h2>Start a New Project</h2>
          <div className="project-grid">
            {projectTypes.map((type) => (
              <button
                key={type.type}
                className="project-card"
                onClick={() => handleNewProject(type.type)}
                style={{
                  borderColor: type.color,
                  boxShadow: `0 0 20px ${type.color}20`,
                }}
              >
                <div className="card-icon">{type.icon}</div>
                <h3>{type.title}</h3>
                <p>{type.desc}</p>
                <span className="card-arrow">→</span>
              </button>
            ))}
          </div>
        </section>

        {/* Recent Projects Section */}
        {projects.length > 0 && (
          <section className="dashboard-section">
            <h2>Your Projects</h2>
            <div className="projects-list">
              {projects.map((project) => (
                <div
                  key={project.id}
                  className="project-item"
                  onClick={() => nav(`/editor?project=${project.id}`)}
                >
                  <div className="project-info">
                    <h3>{project.name}</h3>
                    <p>Type: {project.mode}</p>
                  </div>
                  <div className="project-meta">
                    <span className="project-type">{project.mode}</span>
                    <span className="project-date">
                      {new Date(project.created_at).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Features Section */}
        <section className="dashboard-section features">
          <h2>Powerful Features</h2>
          <div className="features-grid">
            <div className="feature-card">
              <div className="feature-icon">✨</div>
              <h3>AI-Powered</h3>
              <p>Automatic enhancement with machine learning</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">⚡</div>
              <h3>Fast Processing</h3>
              <p>Quick results without compromising quality</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">🎨</div>
              <h3>Creative Tools</h3>
              <p>Professional editing tools at your fingertips</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">💾</div>
              <h3>Cloud Storage</h3>
              <p>Save and access your projects anywhere</p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
        </div>

        <div style={styles.grid}>
          {cards.map((card, i) => (
            <div
              key={i}
              style={{...styles.card, borderColor: card.color + "30"}}
              onClick={card.action}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = card.color + "60";
                e.currentTarget.style.transform = "translateY(-6px)";
                e.currentTarget.style.boxShadow = `0 20px 60px rgba(0,0,0,0.4), 0 0 40px ${card.glow}`;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = card.color + "30";
                e.currentTarget.style.transform = "translateY(0)";
                e.currentTarget.style.boxShadow = "none";
              }}
            >
              <div style={{...styles.icon, background: card.color + "15", color: card.color}}>
                {card.icon}
              </div>
              <h3 style={styles.cardTitle}>{card.title}</h3>
              <p style={styles.cardDesc}>{card.desc}</p>
            </div>
          ))}
        </div>

        {projects.length > 0 && (
          <div style={styles.recentSection}>
            <h2 style={styles.recentTitle}>Recent Projects</h2>
            <div style={styles.projectGrid}>
              {projects.map(p => (
                <div key={p.id} style={styles.projectCard} onClick={() => nav(`/editor?project=${p.id}`)}>
                  <div style={styles.projectType}>{p.type}</div>
                  <div style={styles.projectName}>{p.name}</div>
                  <div style={styles.projectMeta}>{p.mode} · {p.status}</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

const styles = {
  page: { minHeight: "100vh", paddingTop: "80px" },
  container: { maxWidth: "1100px", margin: "0 auto", padding: "40px 24px" },
  header: { marginBottom: "40px", animation: "fadeIn 0.5s ease" },
  title: {
    fontSize: "36px", fontWeight: "800", marginBottom: "8px",
    background: "linear-gradient(135deg, var(--jade), var(--sky))",
    WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
  },
  subtitle: { fontSize: "15px", color: "var(--txt2)" },
  grid: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "20px" },
  card: {
    background: "var(--surface)", backdropFilter: "blur(20px)",
    border: "1px solid var(--rim)", borderRadius: "var(--r-lg)",
    padding: "32px 24px", cursor: "pointer", transition: "all 0.3s ease",
    animation: "fadeIn 0.6s ease",
  },
  icon: { width: "52px", height: "52px", borderRadius: "14px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "24px", marginBottom: "18px" },
  cardTitle: { fontSize: "17px", fontWeight: "700", marginBottom: "6px", color: "var(--txt)" },
  cardDesc: { fontSize: "13px", color: "var(--txt2)", lineHeight: "1.5" },
  recentSection: { marginTop: "48px" },
  recentTitle: { fontSize: "20px", fontWeight: "700", marginBottom: "20px", color: "var(--txt)" },
  projectGrid: { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: "12px" },
  projectCard: {
    background: "var(--surface2)", border: "1px solid var(--rim)",
    borderRadius: "var(--r-md)", padding: "16px", cursor: "pointer",
    transition: "all 0.2s"
  },
  projectType: { fontSize: "10px", color: "var(--jade)", textTransform: "uppercase", letterSpacing: "0.1em", fontWeight: "700", marginBottom: "6px" },
  projectName: { fontSize: "14px", fontWeight: "600", color: "var(--txt)", marginBottom: "4px" },
  projectMeta: { fontSize: "11px", color: "var(--txt3)" },
};
