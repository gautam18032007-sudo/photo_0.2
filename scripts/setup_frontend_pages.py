import os

BASE = r"c:\Users\pc\Desktop\My_Project\ai-editor-website\frontend\src"

def w(path, content):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "w", encoding="utf-8") as f:
        f.write(content)

# ═══════════════════════════════════════════
# Pages: Home, Login, Register, Dashboard, EditorPage
# ═══════════════════════════════════════════

w(os.path.join(BASE, "pages", "Home.js"), """import { useNavigate } from "react-router-dom";

export default function Home() {
  const nav = useNavigate();

  const features = [
    { icon: "\\u270f\\ufe0f", title: "AI Editor", desc: "Edit images, video & audio with AI", color: "var(--jade)" },
    { icon: "\\ud83d\\uddbc\\ufe0f", title: "Image AI", desc: "Enhance & remove backgrounds", color: "var(--coral)" },
    { icon: "\\ud83c\\udfa5", title: "Video AI", desc: "Stabilize & process videos", color: "var(--sky)" },
    { icon: "\\ud83c\\udfa4", title: "Voice Clone", desc: "Clone & synthesize voices", color: "var(--gold)" },
  ];

  return (
    <div style={{ minHeight: "100vh", paddingTop: "80px" }}>
      <section style={styles.hero}>
        <div style={styles.heroInner}>
          <div style={styles.eyebrow}>
            <span style={styles.eyebrowDot} />
            AI-Powered Creative Studio
          </div>
          <h1 style={styles.heroTitle}>
            <span style={styles.titleLine}>Edit at the</span>
            <span style={{...styles.titleLine, ...styles.titleGradient}}>speed of thought</span>
            <span style={styles.titleLine}>with AI</span>
          </h1>
          <p style={styles.heroSub}>
            Professional photo, video & audio editing powered by advanced AI.
          </p>
          <div style={styles.btnRow}>
            <button style={styles.btnPrimary} onClick={() => nav("/editor")}>Start Editing</button>
            <button style={styles.btnSecondary} onClick={() => nav("/dashboard")}>Dashboard</button>
          </div>
        </div>
      </section>

      <section style={styles.features}>
        <div style={styles.grid}>
          {features.map((f, i) => (
            <div key={i} style={{...styles.card, borderTop: `2px solid ${f.color}`}}>
              <div style={{...styles.cardIcon, color: f.color}}>{f.icon}</div>
              <h3 style={styles.cardTitle}>{f.title}</h3>
              <p style={styles.cardDesc}>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

const styles = {
  hero: { maxWidth: "1100px", margin: "0 auto", padding: "80px 24px 40px" },
  heroInner: { maxWidth: "680px" },
  eyebrow: { display: "flex", alignItems: "center", gap: "10px", fontSize: "13px", color: "var(--txt2)", marginBottom: "20px" },
  eyebrowDot: { width: "6px", height: "6px", borderRadius: "50%", background: "var(--jade)", display: "inline-block", boxShadow: "0 0 8px var(--jade)" },
  heroTitle: { fontSize: "clamp(36px, 5vw, 56px)", fontWeight: "800", lineHeight: 1.05, marginBottom: "20px" },
  titleLine: { display: "block" },
  titleGradient: { background: "linear-gradient(90deg, var(--jade), var(--sky))", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" },
  heroSub: { fontSize: "16px", color: "var(--txt2)", maxWidth: "420px", lineHeight: 1.6, marginBottom: "32px" },
  btnRow: { display: "flex", gap: "12px" },
  btnPrimary: { background: "linear-gradient(135deg, var(--jade), var(--jade-dim))", color: "var(--ink)", border: "none", padding: "12px 24px", borderRadius: "12px", fontSize: "14px", fontWeight: "700", cursor: "pointer", fontFamily: "inherit" },
  btnSecondary: { background: "var(--surface2)", color: "var(--txt)", border: "1px solid var(--rim)", padding: "12px 24px", borderRadius: "12px", fontSize: "14px", fontWeight: "600", cursor: "pointer", fontFamily: "inherit" },
  features: { maxWidth: "1100px", margin: "0 auto", padding: "0 24px 80px" },
  grid: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "20px" },
  card: { background: "var(--surface)", border: "1px solid var(--rim)", borderRadius: "16px", padding: "28px", backdropFilter: "blur(20px)", transition: "all 0.3s", cursor: "pointer" },
  cardIcon: { fontSize: "28px", marginBottom: "14px" },
  cardTitle: { fontSize: "17px", fontWeight: "700", color: "var(--txt)", marginBottom: "6px" },
  cardDesc: { fontSize: "13px", color: "var(--txt2)", lineHeight: 1.5 },
};
""")

w(os.path.join(BASE, "pages", "Login.js"), """import { useState } from "react";
import { useNavigate } from "react-router-dom";
import useAuth from "../hooks/useAuth";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const { login, loading, error } = useAuth();
  const nav = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try { await login(email, password); nav("/dashboard"); } catch {}
  };

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <h2 style={styles.title}>Sign In</h2>
        {error && <div style={styles.error}>{error}</div>}
        <form onSubmit={handleSubmit} style={styles.form}>
          <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} style={styles.input} required />
          <input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} style={styles.input} required />
          <button type="submit" style={styles.btn} disabled={loading}>{loading ? "Signing in..." : "Sign In"}</button>
        </form>
        <p style={styles.link} onClick={() => nav("/register")}>No account? Create one</p>
      </div>
    </div>
  );
}

const styles = {
  page: { minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: "20px" },
  card: { background: "var(--surface)", backdropFilter: "blur(20px)", border: "1px solid var(--rim)", borderRadius: "var(--r-lg)", padding: "40px 32px", width: "100%", maxWidth: "380px" },
  title: { fontSize: "24px", fontWeight: "800", marginBottom: "24px", textAlign: "center" },
  form: { display: "flex", flexDirection: "column", gap: "14px" },
  input: { background: "var(--ink2)", border: "1px solid var(--rim)", borderRadius: "10px", padding: "12px 14px", color: "var(--txt)", fontSize: "14px", outline: "none", fontFamily: "inherit" },
  btn: { background: "linear-gradient(135deg, var(--jade), var(--jade-dim))", color: "var(--ink)", border: "none", borderRadius: "12px", padding: "12px", fontSize: "14px", fontWeight: "700", cursor: "pointer", fontFamily: "inherit", marginTop: "4px" },
  error: { background: "rgba(255,92,56,0.12)", color: "#FF5C38", padding: "10px 12px", borderRadius: "8px", fontSize: "12px", fontWeight: "600", marginBottom: "8px" },
  link: { textAlign: "center", marginTop: "16px", color: "var(--txt2)", fontSize: "13px", cursor: "pointer" },
};
""")

w(os.path.join(BASE, "pages", "Register.js"), """import { useState } from "react";
import { useNavigate } from "react-router-dom";
import useAuth from "../hooks/useAuth";

export default function Register() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const { register, loading, error } = useAuth();
  const nav = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (password !== confirm) return;
    try { await register(email, password); nav("/login"); } catch {}
  };

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <h2 style={styles.title}>Create Account</h2>
        {error && <div style={styles.error}>{error}</div>}
        <form onSubmit={handleSubmit} style={styles.form}>
          <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} style={styles.input} required />
          <input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} style={styles.input} required />
          <input type="password" placeholder="Confirm password" value={confirm} onChange={(e) => setConfirm(e.target.value)} style={styles.input} required />
          <button type="submit" style={styles.btn} disabled={loading}>{loading ? "Creating..." : "Create Account"}</button>
        </form>
        <p style={styles.link} onClick={() => nav("/login")}>Already have an account? Sign in</p>
      </div>
    </div>
  );
}

const styles = {
  page: { minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: "20px" },
  card: { background: "var(--surface)", backdropFilter: "blur(20px)", border: "1px solid var(--rim)", borderRadius: "var(--r-lg)", padding: "40px 32px", width: "100%", maxWidth: "380px" },
  title: { fontSize: "24px", fontWeight: "800", marginBottom: "24px", textAlign: "center" },
  form: { display: "flex", flexDirection: "column", gap: "14px" },
  input: { background: "var(--ink2)", border: "1px solid var(--rim)", borderRadius: "10px", padding: "12px 14px", color: "var(--txt)", fontSize: "14px", outline: "none", fontFamily: "inherit" },
  btn: { background: "linear-gradient(135deg, var(--jade), var(--jade-dim))", color: "var(--ink)", border: "none", borderRadius: "12px", padding: "12px", fontSize: "14px", fontWeight: "700", cursor: "pointer", fontFamily: "inherit", marginTop: "4px" },
  error: { background: "rgba(255,92,56,0.12)", color: "#FF5C38", padding: "10px 12px", borderRadius: "8px", fontSize: "12px", fontWeight: "600", marginBottom: "8px" },
  link: { textAlign: "center", marginTop: "16px", color: "var(--txt2)", fontSize: "13px", cursor: "pointer" },
};
""")

w(os.path.join(BASE, "pages", "Dashboard.js"), """import { useState, useEffect } from "react";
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
    { icon: "\\u270f\\ufe0f", title: "AI Editor", desc: "Full creative suite", action: () => handleNewProject("image"), color: "var(--jade)", glow: "rgba(0,232,122,0.15)" },
    { icon: "\\ud83d\\uddbc\\ufe0f", title: "Image AI", desc: "Enhance & retouch", action: () => handleNewProject("image"), color: "var(--coral)", glow: "rgba(255,92,56,0.15)" },
    { icon: "\\ud83c\\udfa5", title: "Video AI", desc: "Edit & stabilize", action: () => handleNewProject("video"), color: "var(--sky)", glow: "rgba(56,196,255,0.15)" },
    { icon: "\\ud83c\\udfa4", title: "Audio Studio", desc: "Enhance & clone", action: () => handleNewProject("audio"), color: "var(--gold)", glow: "rgba(245,200,66,0.15)" },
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
                  <div style={styles.projectMeta}>{p.mode} \\u00b7 {p.status}</div>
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
""")

print("Frontend pages written.")
