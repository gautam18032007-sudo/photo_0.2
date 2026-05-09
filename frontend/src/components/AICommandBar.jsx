import { useEffect, useRef, useState } from "react";
import { aiCommand } from "../services/advancedService";

export default function AICommandBar({ projectId = null }) {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState("");
  const inputRef = useRef(null);

  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setOpen((v) => !v); }
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => { if (open) setTimeout(() => inputRef.current?.focus(), 50); }, [open]);

  const submit = async () => {
    if (!input.trim()) return;
    setLoading(true); setResult("");
    try {
      const res = await aiCommand(input.trim(), projectId);
      setResult(res.data?.message || "AI command accepted.");
      setTimeout(() => setOpen(false), 3000);
    } catch (error) {
      setResult(error.response?.data?.detail || error.friendlyMessage || "AI command failed.");
    } finally { setLoading(false); }
  };

  if (!open) return null;
  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 9999, background: "rgba(0,0,0,0.5)", display: "grid", placeItems: "center" }} onClick={() => setOpen(false)}>
      <div style={{ width: "min(560px, 92vw)", background: "var(--surface)", border: "1px solid var(--border)", color: "var(--text)", borderRadius: 20, padding: 20 }} onClick={(e) => e.stopPropagation()}>
        <input ref={inputRef} value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => e.key === "Enter" && submit()} placeholder="Type AI command... e.g. 'Make this cinematic'" style={{ width: "100%", fontSize: 18, padding: 14, borderRadius: 14, border: "1px solid var(--border)", background: "transparent", color: "var(--text)" }} />
        <button className="primary-btn" disabled={loading} onClick={submit} style={{ marginTop: 12 }}>{loading ? "Thinking..." : "Run Command"}</button>
        {result && <p className="muted" style={{ color: result.includes("failed") ? "#c0392b" : "#0a8f5a" }}>{result}</p>}
      </div>
    </div>
  );
}
