import { useState } from "react";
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
