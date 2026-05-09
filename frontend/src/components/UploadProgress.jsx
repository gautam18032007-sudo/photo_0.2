export default function UploadProgress({ uploading, progress = 0, fileName = "", onCancel }) {
  if (!uploading) return null;
  return (
    <div style={{ position: "fixed", bottom: 20, right: 20, zIndex: 1000, width: 320, background: "var(--surface)", border: "1px solid var(--border)", color: "var(--text)", borderRadius: 16, padding: 16, boxShadow: "0 18px 40px rgba(0,0,0,.22)", animation: "slideUp .25s ease" }}>
      <style>{`@keyframes slideUp{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:translateY(0)}}`}</style>
      <strong>{fileName || "Uploading file"}</strong>
      <div style={{ height: 8, borderRadius: 999, background: "rgba(255,255,255,.15)", overflow: "hidden", marginTop: 10 }}>
        <div style={{ height: "100%", width: `${Math.max(0, Math.min(100, progress))}%`, background: "linear-gradient(90deg,var(--brand),var(--accent,var(--brand)))" }} />
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 8 }}>
        <span className="muted">{progress}%</span>
        <button className="pill" onClick={onCancel}>Cancel</button>
      </div>
    </div>
  );
}
