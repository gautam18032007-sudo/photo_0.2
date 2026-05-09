import { useEffect, useState } from "react";
import { useApp } from "../context/AppContext";

export default function ToastContainer() {
  const { notifications = [] } = useApp?.() || {};
  const [visible, setVisible] = useState(notifications);
  useEffect(() => setVisible(notifications), [notifications]);
  useEffect(() => {
    const timers = visible.map((n) => setTimeout(() => setVisible((prev) => prev.filter((x) => x.id !== n.id)), 4000));
    return () => timers.forEach(clearTimeout);
  }, [visible]);
  const bg = { success: "#E1F5EE", error: "#FAECE7", info: "#E6F1FB" };
  return (
    <div style={{ position: "fixed", top: 20, right: 20, display: "flex", flexDirection: "column", gap: 8, zIndex: 9999 }}>
      <style>{`@keyframes slideInRight{from{opacity:0;transform:translateX(24px)}to{opacity:1;transform:translateX(0)}}`}</style>
      {visible.map((n) => (
        <div key={n.id} style={{ background: bg[n.type] || bg.info, borderRadius: 8, padding: "12px 16px", maxWidth: 340, animation: "slideInRight .2s ease", color: "#111", display: "flex", gap: 12 }}>
          <span>{n.message}</span><button onClick={() => setVisible((prev) => prev.filter((x) => x.id !== n.id))}>×</button>
        </div>
      ))}
    </div>
  );
}
