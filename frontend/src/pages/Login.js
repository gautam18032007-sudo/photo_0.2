import { useState } from "react";
import { useNavigate } from "react-router-dom";
import useAuth from "../hooks/useAuth";
import "../styles/auth.css";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const { login, loading, error } = useAuth();
  const nav = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      alert("Please fill all fields");
      return;
    }
    try {
      await login(email, password);
      nav("/dashboard");
    } catch (err) {
      // error shown from hook
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-container">
        <div className="auth-card">
          <div className="auth-header">
            <h1>AI Editor Studio</h1>
            <p>Sign in to your account</p>
          </div>

          {error && <div className="auth-error">{error}</div>}

          <form onSubmit={handleSubmit} className="auth-form">
            <div className="form-group">
              <label htmlFor="email">Email Address</label>
              <input
                id="email"
                type="email"
                placeholder="your@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="form-input"
                disabled={loading}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="password">Password</label>
              <input
                id="password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="form-input"
                disabled={loading}
                required
              />
            </div>

            <button type="submit" className="auth-btn" disabled={loading}>
              {loading ? "Signing in..." : "Sign In"}
            </button>
          </form>

          <div className="auth-footer">
            <p>
              Don't have an account?{" "}
              <button
                type="button"
                className="auth-link"
                onClick={() => nav("/register")}
              >
                Create one
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
    </div>
  );
}

const styles = {
  page: { minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: "20px" },
  card: { background: "var(--surface)", backdropFilter: "blur(20px)", border: "1px solid var(--rim)", borderRadius: "var(--r-lg)", padding: "40px 32px", width: "100%", maxWidth: "380px" },
  title: { fontSize: "24px", fontWeight: "800", marginBottom: "24px", textAlign: "center" },
  form: { display: "flex", flexDirection: "column", gap: "14px" },
  input: { background: "var(--ink2)", border: "1px solid var(--rim)", borderRadius: "10px", padding: "12px 14px", color: "var(--txt)", fontSize: "14px", outline: "none", fontFamily: "inherit", transition: "all 0.2s" },
  btn: { background: "linear-gradient(135deg, var(--jade), var(--jade-dim))", color: "var(--ink)", border: "none", borderRadius: "12px", padding: "12px", fontSize: "14px", fontWeight: "700", cursor: "pointer", fontFamily: "inherit", marginTop: "4px" },
  error: { background: "rgba(255,92,56,0.12)", color: "#FF5C38", padding: "10px 12px", borderRadius: "8px", fontSize: "12px", fontWeight: "600", marginBottom: "8px" },
  link: { textAlign: "center", marginTop: "16px", color: "var(--txt2)", fontSize: "13px", cursor: "pointer", transition: "color 0.2s" },
};
