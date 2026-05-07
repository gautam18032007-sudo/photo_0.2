import { useNavigate, useLocation } from "react-router-dom";
import { useApp } from "../../context/AppContext";
import useAuth from "../../hooks/useAuth";

export default function Navbar() {
  const nav = useNavigate();
  const loc = useLocation();
  const { isAuthenticated } = useAuth();
  const { user, logout } = useApp();

  const links = [
    { path: "/", label: "Home" },
    { path: "/dashboard", label: "Dashboard" },
    { path: "/editor", label: "Editor" },
  ];

  return (
    <nav style={styles.nav}>
      <div style={styles.inner}>
        <div style={styles.logo} onClick={() => nav("/")}>
          <span style={styles.logoIcon}>AI</span>
          Editor Studio
        </div>
        <div style={styles.links}>
          {links.map(l => (
            <span
              key={l.path}
              style={{...styles.link, ...(loc.pathname === l.path ? styles.linkActive : {})}}
              onClick={() => nav(l.path)}
            >
              {l.label}
            </span>
          ))}
        </div>
        <div style={styles.auth}>
          {isAuthenticated ? (
            <div style={styles.user}>
              <span style={styles.userName}>{user?.full_name || user?.email || "User"}</span>
              <button style={styles.btnOutline} onClick={logout}>Sign Out</button>
            </div>
          ) : (
            <div style={styles.authBtns}>
              <button style={styles.btnOutline} onClick={() => nav("/login")}>Sign In</button>
              <button style={styles.btnFilled} onClick={() => nav("/register")}>Get Started</button>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}

const styles = {
  nav: { position: "fixed", top: 0, left: 0, right: 0, zIndex: 100, backdropFilter: "blur(20px)", borderBottom: "1px solid rgba(255,255,255,0.06)" },
  inner: { maxWidth: "1200px", margin: "0 auto", padding: "14px 24px", display: "flex", alignItems: "center", justifyContent: "space-between" },
  logo: { fontSize: "18px", fontWeight: "800", color: "var(--txt)", cursor: "pointer", display: "flex", alignItems: "center", gap: "8px" },
  logoIcon: { background: "linear-gradient(135deg, var(--jade), var(--sky))", color: "var(--ink)", fontSize: "11px", fontWeight: "900", padding: "4px 8px", borderRadius: "6px" },
  links: { display: "flex", gap: "24px", alignItems: "center" },
  link: { fontSize: "13px", color: "var(--txt2)", cursor: "pointer", transition: "color 0.2s", fontWeight: "500" },
  linkActive: { color: "var(--jade)", fontWeight: "600" },
  auth: { display: "flex", alignItems: "center", gap: "12px" },
  authBtns: { display: "flex", gap: "8px" },
  btnOutline: { background: "transparent", border: "1px solid var(--rim)", color: "var(--txt)", padding: "8px 14px", borderRadius: "8px", fontSize: "12px", fontWeight: "600", cursor: "pointer", fontFamily: "inherit" },
  btnFilled: { background: "linear-gradient(135deg, var(--jade), var(--sky))", color: "var(--ink)", border: "none", padding: "8px 14px", borderRadius: "8px", fontSize: "12px", fontWeight: "700", cursor: "pointer", fontFamily: "inherit" },
  user: { display: "flex", alignItems: "center", gap: "12px" },
  userName: { fontSize: "12px", color: "var(--txt2)", maxWidth: "120px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" },
};
