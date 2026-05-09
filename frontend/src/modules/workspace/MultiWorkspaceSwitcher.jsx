import GlassPanel from "../ui/GlassPanel";

const workspaces = ["Image Studio", "Video Suite", "Audio Lab", "AI Command"];

export default function MultiWorkspaceSwitcher({ active, onChange }) {
  return (
    <GlassPanel title="Multi Workspace">
      <div className="tag-row">
        {workspaces.map((item) => (
          <button
            key={item}
            className={`pill ${active === item ? "active" : ""}`}
            onClick={() => onChange(item)}
          >
            {item}
          </button>
        ))}
      </div>
    </GlassPanel>
  );
}
