import { useNavigate } from "react-router-dom";

export default function Home() {
  const nav = useNavigate();

  const features = [
    { icon: "\u270f\ufe0f", title: "AI Editor", desc: "Edit images, video & audio with AI", color: "var(--jade)" },
    { icon: "\ud83d\uddbc\ufe0f", title: "Image AI", desc: "Enhance & remove backgrounds", color: "var(--coral)" },
    { icon: "\ud83c\udfa5", title: "Video AI", desc: "Stabilize & process videos", color: "var(--sky)" },
    { icon: "\ud83c\udfa4", title: "Voice Clone", desc: "Clone & synthesize voices", color: "var(--gold)" },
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
