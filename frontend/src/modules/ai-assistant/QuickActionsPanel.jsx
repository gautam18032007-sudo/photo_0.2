import { useState } from "react";
import GlassPanel from "../ui/GlassPanel";
import { aiCommand } from "../../services/advancedService";

const actions = [
  { label: "Generate Thumbnail", command: "Generate thumbnail from video" },
  { label: "Cut Highlights", command: "Cut highlight reel from video" },
  { label: "Create Captions", command: "Generate captions for media" },
  { label: "Remove Background", command: "Remove background from image" },
];

export default function QuickActionsPanel({ projectId = null }) {
  const [loading, setLoading] = useState(null);
  const [result, setResult] = useState("");

  const run = async (action) => {
    setLoading(action.label);
    setResult("");
    try {
      const res = await aiCommand(action.command, projectId);
      setResult(res.data?.message || "Action queued.");
    } catch (error) {
      setResult(error.response?.data?.detail || error.friendlyMessage || "Quick action failed.");
    } finally {
      setLoading(null);
    }
  };

  return (
    <GlassPanel title="Quick Actions">
      <div className="tag-row">
        {actions.map((action) => (
          <button key={action.label} className="pill" disabled={loading === action.label} onClick={() => run(action)}>
            {loading === action.label ? "Working..." : action.label}
          </button>
        ))}
      </div>
      {result && <p className="muted">{result}</p>}
    </GlassPanel>
  );
}
