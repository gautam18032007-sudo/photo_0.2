import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { getProjects, createProject } from "../services/editorService";
import { useApp } from "../context/AppContext";

export default function Dashboard() {
  const nav = useNavigate();
  const { addNotification } = useApp();
  const [projects, setProjects] = useState([]);

  useEffect(() => { loadProjects(); }, []);

  const loadProjects = async () => {
    try {
      const res = await getProjects();
      setProjects(res.data || []);
    } catch (e) { console.log("Could not load projects"); }
  };

  const handleNewProject = async (type) => {
    try {
      const res = await createProject(
        `${type.charAt(0).toUpperCase() + type.slice(1)} Project`,
        type,
        "manual"
      );
      addNotification("Project created", "success");
      nav(`/editor?project=${res.data.id}`);
    } catch (e) {
      addNotification("Failed to create project", "error");
    }
  };

  const cards = [
    { icon: "\u270f\ufe0f", title: "AI Editor", desc: "Full creative suite", action: () => handleNewProject("image"), color: "var(--jade)", glow: "rgba(0,232,122,0.15)" },
    { icon: "\ud83d\uddbc\ufe0f", title: "Image AI", desc: "Enhance & retouch", action: () => handleNewProject("image"), color: "var(--coral)", glow: "rgba(255,92,56,0.15)" },
    { icon: "\ud83c\udfa5", title: "Video AI", desc: "Edit & stabilize", action: () => handleNewProject("video"), color: "var(--sky)", glow: "rgba(56,196,255,0.15)" },
    { icon: "\ud83c\udfa4", title: "Audio Studio", desc: "Enhance & clone", action: () => handleNewProject("audio"), color: "var(--gold)", glow: "rgba(245,200,66,0.15)" },
  ];

  return (
    <div style={styles.page}>
      <div style={styles.container}>
        <div style={styles.header}>
          <h1 style={styles.title}>Dashboard</h1>
          <p style={styles.subtitle}>Your creative workspace</p>
        </div>
        <div style={styles.grid}>
          {cards.map((card, i) => (
            <div key={i} style={{...styles.card, borderColor: card.color + "30"}}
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
              <div style={{...styles.icon, background: card.color + "15", color: card.color}}>{card.icon}</div>
              <h3 style={styles.cardTitle}>{card.title}</h3>
              <p style={styles.cardDesc}>{card.desc}</p>
            </div>
          ))}
        </div>
        {projects.length > 0 && (
          <div style={styles.recent}>
            <h2 style={styles.recentTitle}>Recent Projects</h2>
            <div style={styles.projectGrid}>
              {projects.map(p => (
                <div key={p.id} style={styles.projectCard} onClick={() => nav(`/editor?project=${p.id}`)}>
                  <div style={styles.projectType}>{p.type}</div>
                  <div style={styles.projectName}>{p.name}</div>
                  <div style={styles.projectMeta}>{p.mode} \u00b7 {p.status}</div>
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
  title: { fontSize: "36px", fontWeight: "800", marginBottom: "8px", background: "linear-gradient(135deg, var(--jade), var(--sky))", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" },
  subtitle: { fontSize: "15px", color: "var(--txt2)" },
  grid: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "20px" },
  card: { background: "var(--surface)", backdropFilter: "blur(20px)", border: "1px solid var(--rim)", borderRadius: "var(--r-lg)", padding: "32px 24px", cursor: "pointer", transition: "all 0.3s ease", animation: "fadeIn 0.6s ease" },
  icon: { width: "52px", height: "52px", borderRadius: "14px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "24px", marginBottom: "18px" },
  cardTitle: { fontSize: "17px", fontWeight: "700", marginBottom: "6px", color: "var(--txt)" },
  cardDesc: { fontSize: "13px", color: "var(--txt2)", lineHeight: "1.5" },
  recent: { marginTop: "48px" },
  recentTitle: { fontSize: "20px", fontWeight: "700", marginBottom: "20px", color: "var(--txt)" },
  projectGrid: { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: "12px" },
  projectCard: { background: "var(--surface2)", border: "1px solid var(--rim)", borderRadius: "var(--r-md)", padding: "16px", cursor: "pointer", transition: "all 0.2s" },
  projectType: { fontSize: "10px", color: "var(--jade)", textTransform: "uppercase", letterSpacing: "0.1em", fontWeight: "700", marginBottom: "6px" },
  projectName: { fontSize: "14px", fontWeight: "600", color: "var(--txt)", marginBottom: "4px" },
  projectMeta: { fontSize: "11px", color: "var(--txt3)" },
};
