import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import CalibrationDial from "../components/CalibrationDial";
import "../styles/home.css";

export default function Home() {
  const nav = useNavigate();

  const features = [
    ["01", "AI Command Engine", "Type precise editing instructions and let the workspace translate them into actions."],
    ["02", "Hybrid Manual Control", "Timeline, layers, filters, crop, export, and media panels stay editable after AI changes."],
    ["03", "Unified Media Core", "Image, video, audio, voice and subtitle workflows live inside one calibrated studio."],
    ["04", "Glass Clock Interface", "A premium dark instrument-panel system with grid guides, rings, ticks and slow motion."],
  ];

  const tools = ["Image Enhance", "Video Timeline", "Audio Clean-up", "Voice Lab", "AI Subtitles", "Export Queue"];

  return (
    <div className="home-page clock-system-page">
      <Navbar />

      <section className="clock-hero">
        <div className="hero-copy-shell">
          <div className="glass-pill">AI MULTIMEDIA CALIBRATION SYSTEM</div>
          <h1>
            Create with a
            <span> precision AI editor</span>
          </h1>
          <p>
            A futuristic dark studio for photo, video, audio and AI-command editing. Designed like a scientific instrument panel with glass shells, crosshairs and calibrated motion.
          </p>
          <div className="hero-actions">
            <button className="glass-btn primary" onClick={() => nav("/register")}>Create account</button>
            <button className="glass-btn" onClick={() => nav("/login")}>Sign in</button>
          </div>
          <div className="hero-metrics">
            <div><strong>03</strong><small>Media engines</small></div>
            <div><strong>24</strong><small>AI actions</small></div>
            <div><strong>01</strong><small>Unified workspace</small></div>
          </div>
        </div>

        <div className="hero-dial-shell">
          <CalibrationDial />
        </div>
      </section>

      <section className="instrument-section">
        <div className="section-kicker">SYSTEM MODULES</div>
        <div className="instrument-card-grid">
          {features.map(([num, title, desc]) => (
            <article className="instrument-card" key={title}>
              <span>{num}</span>
              <h3>{title}</h3>
              <p>{desc}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="instrument-section tools-band">
        <div>
          <div className="section-kicker">CONTROL SURFACE</div>
          <h2>Everything stays editable.</h2>
        </div>
        <div className="tool-pills">
          {tools.map((tool) => <button key={tool}>{tool}</button>)}
        </div>
      </section>
    </div>
  );
}
