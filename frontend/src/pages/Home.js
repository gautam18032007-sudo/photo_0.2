import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import "../styles/home.css";

export default function Home() {
  const nav = useNavigate();

  const features = [
    {
      icon: "✨",
      title: "AI-Powered",
      desc: "Intelligent editing with machine learning",
    },
    {
      icon: "⚡",
      title: "Lightning Fast",
      desc: "Get results in seconds, not hours",
    },
    {
      icon: "🎨",
      title: "Professional Tools",
      desc: "Powerful features for creators",
    },
    {
      icon: "💾",
      title: "Cloud Sync",
      desc: "Access your projects anywhere",
    },
  ];

  const tools = [
    {
      icon: "🖼️",
      title: "Image Editor",
      desc: "Enhance, retouch, and transform images",
    },
    {
      icon: "🎥",
      title: "Video Editor",
      desc: "Edit, trim, and stabilize videos",
    },
    {
      icon: "🎤",
      title: "Audio Studio",
      desc: "Enhance audio and clone voices",
    },
    {
      icon: "🤖",
      title: "AI Commands",
      desc: "Edit with natural language",
    },
  ];

  return (
    <div className="home-page">
      <Navbar />

      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-container">
          <div className="hero-badge">✨ AI-Powered Creative Studio</div>

          <h1 className="hero-title">
            Edit at the<br />
            <span className="gradient-text">speed of thought</span>
          </h1>

          <p className="hero-subtitle">
            Professional photo, video, and audio editing powered by advanced AI.
            <br />
            Type what you want. Watch it happen.
          </p>

          <div className="hero-buttons">
            <button className="btn btn-primary large" onClick={() => nav("/register")}>
              Start Free → 
            </button>
            <button className="btn btn-secondary large" onClick={() => nav("/login")}>
              <span>▶</span> Watch Demo
            </button>
          </div>
        </div>

        <div className="hero-glow"></div>
      </section>

      {/* Features Section */}
      <section className="features-section">
        <div className="section-container">
          <div className="section-header">
            <h2>Powerful AI Features</h2>
            <p>Everything you need to create professional content</p>
          </div>

          <div className="features-grid">
            {features.map((feature, idx) => (
              <div key={idx} className="feature-box">
                <div className="feature-icon-large">{feature.icon}</div>
                <h3>{feature.title}</h3>
                <p>{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Tools Section */}
      <section className="tools-section">
        <div className="section-container">
          <div className="section-header">
            <h2>Complete Toolkit</h2>
            <p>All the tools you need in one place</p>
          </div>

          <div className="tools-grid">
            {tools.map((tool, idx) => (
              <div key={idx} className="tool-card">
                <div className="tool-icon">{tool.icon}</div>
                <h3>{tool.title}</h3>
                <p>{tool.desc}</p>
                <div className="tool-arrow">→</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="cta-section">
        <div className="cta-container">
          <div className="cta-content">
            <h2>Ready to Create Something Amazing?</h2>
            <p>Join thousands of creators using AI Editor Studio</p>
            <button className="btn btn-primary large" onClick={() => nav("/register")}>
              Get Started Free →
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="footer">
        <div className="footer-content">
          <div className="footer-section">
            <h4>🎬 AI Editor Studio</h4>
            <p>Professional AI-powered editing suite</p>
          </div>
          <div className="footer-section">
            <h4>Product</h4>
            <a href="/editor">Editor</a>
            <a href="#pricing">Pricing</a>
            <a href="#features">Features</a>
          </div>
          <div className="footer-section">
            <h4>Company</h4>
            <a href="#about">About</a>
            <a href="#blog">Blog</a>
            <a href="#contact">Contact</a>
          </div>
          <div className="footer-section">
            <h4>Legal</h4>
            <a href="#privacy">Privacy</a>
            <a href="#terms">Terms</a>
          </div>
        </div>
        <div className="footer-bottom">
          <p>&copy; 2024 AI Editor Studio. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
            {features.map((f, i) => (
              <div
                key={i}
                style={{...styles.bentoCard, borderTop: `2px solid ${f.color}40`}}
                onClick={() => nav("/login")}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = f.color + "80";
                  e.currentTarget.style.transform = "translateY(-6px)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = "var(--rim)";
                  e.currentTarget.style.transform = "translateY(0)";
                }}
              >
                <div style={{...styles.bentoIcon, color: f.color}}>{f.icon}</div>
                <h3 style={styles.bentoTitle}>{f.title}</h3>
                <p style={styles.bentoDesc}>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section style={styles.workflow}>
        <div style={styles.container}>
          <div style={{...styles.secHeader, textAlign: "center"}}>
            <div style={{...styles.secLabel, justifyContent: "center"}}>How It Works</div>
            <h2 style={styles.secTitle}>From raw file to masterpiece</h2>
          </div>
          <div style={styles.steps}>
            {[
              { num: "01", icon: "📂", title: "Upload", desc: "Drop photo, video, or audio. Up to 500MB." },
              { num: "02", icon: "⚙", title: "Choose Mode", desc: "Manual workspace or AI auto-mode." },
              { num: "03", icon: "✦", title: "Edit", desc: "Use sliders, AI tools, or type instructions." },
              { num: "04", icon: "⚡", title: "Process", desc: "Celery async queue + GPU acceleration." },
              { num: "05", icon: "🚀", title: "Export", desc: "Download in any format, any quality." },
            ].map((s, i) => (
              <div key={i} style={styles.step}>
                <div style={styles.stepNum}>{s.num}</div>
                <div style={styles.stepEmoji}>{s.icon}</div>
                <h4 style={styles.stepTitle}>{s.title}</h4>
                <p style={styles.stepDesc}>{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer style={styles.footer}>
        <div style={styles.footerInner}>
          <div style={styles.footerBrand}>
            <span style={styles.footerLogo}>AI Editor</span>
            <p style={styles.footerText}>Professional AI-powered editing — right in your browser.</p>
          </div>
          <div style={styles.footerCopy}>© 2026 AI Editor. All rights reserved.</div>
        </div>
      </footer>
    </div>
  );
}

const styles = {
  container: { maxWidth: "1200px", margin: "0 auto", padding: "0 24px" },
  hero: { minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: "120px 24px 60px", position: "relative" },
  heroInner: { maxWidth: "800px", textAlign: "center", animation: "fadeIn 0.8s ease" },
  eyebrow: { display: "inline-flex", alignItems: "center", gap: "8px", background: "var(--jade-ghost)", border: "0.5px solid rgba(0,232,122,0.2)", borderRadius: "100px", padding: "6px 16px", fontSize: "13px", color: "var(--jade)", letterSpacing: "0.04em", fontWeight: "500", marginBottom: "28px" },
  eyebrowDot: { width: "8px", height: "8px", borderRadius: "50%", background: "var(--jade)", boxShadow: "0 0 8px var(--jade)" },
  heroTitle: { fontSize: "clamp(2.5rem, 6vw, 5rem)", fontWeight: "800", lineHeight: "1.05", letterSpacing: "-0.04em", marginBottom: "20px" },
  titleLine: { display: "block" },
  titleGradient: { background: "linear-gradient(135deg, var(--jade) 0%, var(--sky) 50%, var(--gold) 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundSize: "200% 100%", animation: "shimmer 4s ease-in-out infinite alternate" },
  heroSub: { fontSize: "1.1rem", color: "var(--txt2)", lineHeight: "1.7", fontWeight: "300", maxWidth: "480px", margin: "0 auto 32px" },
  heroActions: { display: "flex", gap: "16px", justifyContent: "center", alignItems: "center", flexWrap: "wrap" },
  btnJade: { background: "var(--jade)", color: "var(--ink)", padding: "14px 28px", borderRadius: "100px", fontSize: "14px", fontWeight: "700", border: "none", cursor: "pointer", transition: "all 0.25s", letterSpacing: "-0.01em" },
  btnGhost: { display: "flex", alignItems: "center", gap: "10px", background: "transparent", color: "var(--txt2)", padding: "14px 24px", borderRadius: "100px", fontSize: "14px", fontWeight: "500", border: "none", cursor: "pointer", transition: "color 0.2s" },
  playIcon: { width: "36px", height: "36px", borderRadius: "50%", border: "0.5px solid var(--rim2)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "10px", transition: "all 0.3s" },
  features: { padding: "80px 24px" },
  secHeader: { marginBottom: "48px", animation: "fadeUp 0.6s ease" },
  secLabel: { display: "flex", alignItems: "center", gap: "8px", fontSize: "12px", color: "var(--jade)", textTransform: "uppercase", letterSpacing: "0.12em", fontWeight: "600", marginBottom: "12px" },
  secTitle: { fontSize: "clamp(1.8rem, 4vw, 3rem)", fontWeight: "800", letterSpacing: "-0.04em", lineHeight: "1.1", color: "var(--txt)" },
  bentoGrid: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: "16px" },
  bentoCard: { background: "var(--surface)", border: "1px solid var(--rim)", borderRadius: "var(--r-lg)", padding: "32px 24px", cursor: "pointer", transition: "all 0.3s ease", animation: "fadeUp 0.6s ease" },
  bentoIcon: { fontSize: "2rem", marginBottom: "16px" },
  bentoTitle: { fontSize: "18px", fontWeight: "700", marginBottom: "8px", color: "var(--txt)" },
  bentoDesc: { fontSize: "14px", color: "var(--txt2)", lineHeight: "1.6", fontWeight: "300" },
  workflow: { padding: "80px 24px", background: "var(--surface)", borderTop: "1px solid var(--rim)", borderBottom: "1px solid var(--rim)" },
  steps: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "24px", marginTop: "40px" },
  step: { textAlign: "center", padding: "16px", animation: "fadeUp 0.6s ease" },
  stepNum: { width: "56px", height: "56px", borderRadius: "50%", margin: "0 auto 16px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "14px", fontWeight: "700", color: "var(--jade)", border: "1px solid var(--rim2)", background: "var(--ink)" },
  stepEmoji: { fontSize: "1.5rem", marginBottom: "12px" },
  stepTitle: { fontSize: "16px", fontWeight: "700", marginBottom: "6px", color: "var(--txt)" },
  stepDesc: { fontSize: "13px", color: "var(--txt3)", lineHeight: "1.55", fontWeight: "300" },
  footer: { padding: "40px 24px", borderTop: "1px solid var(--rim)" },
  footerInner: { maxWidth: "1200px", margin: "0 auto", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "16px" },
  footerBrand: { display: "flex", flexDirection: "column", gap: "4px" },
  footerLogo: { fontSize: "18px", fontWeight: "800", color: "var(--jade)" },
  footerText: { fontSize: "13px", color: "var(--txt3)" },
  footerCopy: { fontSize: "12px", color: "var(--txt3)" },
};
