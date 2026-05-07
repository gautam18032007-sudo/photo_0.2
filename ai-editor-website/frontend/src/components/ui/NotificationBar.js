import { useApp } from "../../context/AppContext";

export default function NotificationBar() {
  const { notifications, globalError, clearError } = useApp();

  return (
    <div style={styles.container}>
      {globalError && (
        <div style={styles.errorBox} onClick={clearError}>
          <span style={styles.errorIcon}>!</span>
          <span style={styles.msg}>{globalError}</span>
          <span style={styles.close}>×</span>
        </div>
      )}
      {notifications.map(n => (
        <div key={n.id} style={{...styles.toast, ...(n.type === "error" ? styles.tError : n.type === "success" ? styles.tSuccess : styles.tInfo)}}>
          {n.msg}
        </div>
      ))}
    </div>
  );
}

const styles = {
  container: { position: "fixed", top: "70px", right: "20px", zIndex: 9999, display: "flex", flexDirection: "column", gap: "8px" },
  errorBox: { background: "rgba(255,92,56,0.15)", border: "1px solid rgba(255,92,56,0.3)", borderRadius: "12px", padding: "12px 16px", color: "#FF5C38", fontSize: "13px", fontWeight: "600", display: "flex", alignItems: "center", gap: "8px", cursor: "pointer", backdropFilter: "blur(10px)" },
  errorIcon: { width: "18px", height: "18px", borderRadius: "50%", background: "#FF5C38", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "12px", fontWeight: "700" },
  close: { marginLeft: "auto", fontSize: "16px" },
  msg: { flex: 1 },
  toast: { padding: "10px 16px", borderRadius: "10px", fontSize: "12px", fontWeight: "500", backdropFilter: "blur(10px)", animation: "fadeIn 0.3s ease", boxShadow: "0 8px 24px rgba(0,0,0,0.3)" },
  tError: { background: "rgba(255,92,56,0.12)", color: "#FF5C38", border: "1px solid rgba(255,92,56,0.2)" },
  tSuccess: { background: "rgba(0,232,122,0.12)", color: "var(--jade)", border: "1px solid rgba(0,232,122,0.2)" },
  tInfo: { background: "rgba(56,196,255,0.12)", color: "var(--sky)", border: "1px solid rgba(56,196,255,0.2)" },
};
