import { motion } from "framer-motion";
import { Bell, MoonStar, Search, Sun, WandSparkles } from "lucide-react";
import { useTheme } from "../../context/ThemeContext";

export function WorkspaceSidebar({ items, active, onSelect }) {
  return (
    <aside className="workspace-sidebar glass-panel">
      <div className="brand-chip">Creator Studio 2026</div>
      <nav className="workspace-nav">
        {items.map((item) => (
          <button
            key={item.id}
            className={`workspace-nav-item ${active === item.id ? "active" : ""}`}
            onClick={() => onSelect(item.id)}
          >
            <item.icon size={18} />
            <span>{item.label}</span>
          </button>
        ))}
      </nav>
    </aside>
  );
}

export function WorkspaceTopbar({ title, onToggleTheme }) {
  const { theme } = useTheme();
  return (
    <motion.header
      className="workspace-topbar glass-panel"
      initial={{ opacity: 0, y: -12 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <div>
        <h2>{title}</h2>
        <p>Professional multimedia workspace</p>
      </div>
      <div className="workspace-topbar-actions">
        <button className="icon-btn">
          <Search size={16} />
        </button>
        <button className="icon-btn">
          <Bell size={16} />
        </button>
        <button className="icon-btn">
          <WandSparkles size={16} />
        </button>
        <button className="icon-btn" onClick={onToggleTheme}>
          {theme === "dark" ? <Sun size={16} /> : <MoonStar size={16} />}
        </button>
      </div>
    </motion.header>
  );
}
