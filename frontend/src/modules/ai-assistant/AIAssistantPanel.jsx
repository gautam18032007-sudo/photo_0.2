import { useEffect, useState } from "react";
import GlassPanel from "../ui/GlassPanel";
import { aiCommand, aiHistory, getAIMemory, saveAIMemory } from "../../services/advancedService";

const fallbackMessages = [
  { role: "assistant", text: "AI ready. Try: Make this video cinematic, Generate subtitles, Create 9:16 reel." },
];

export default function AIAssistantPanel({ projectId = null }) {
  const [messages, setMessages] = useState(fallbackMessages);
  const [prompt, setPrompt] = useState("");
  const [loading, setLoading] = useState(false);
  const [memory, setMemory] = useState(null);

  useEffect(() => {
    aiHistory(projectId)
      .then((res) => {
        const history = res.data?.history || [];
        if (history.length) {
          setMessages([
            { role: "assistant", text: "Previous AI commands loaded." },
            ...history.slice(0, 6).reverse().map((item) => ({ role: "user", text: item.command })),
          ]);
        }
      })
      .catch(() => {});
    getAIMemory(projectId)
      .then((res) => setMemory(res.data?.memory || null))
      .catch(() => {});
  }, [projectId]);

  const sendCommand = async () => {
    const command = prompt.trim();
    if (!command || loading) return;
    setPrompt("");
    setLoading(true);
    setMessages((prev) => [...prev, { role: "user", text: command }]);
    try {
      const res = await aiCommand(command, projectId, { memory });
      const plan = res.data?.plan;
      const reply = plan?.steps?.length
        ? `${res.data?.message || "Command accepted"}\n• ${plan.steps.join("\n• ")}`
        : res.data?.message || "AI command completed.";
      setMessages((prev) => [...prev, { role: "assistant", text: reply }]);
      await saveAIMemory({ last_command: command, preferred_action: plan?.action || "general" }, projectId).catch(() => {});
    } catch (error) {
      setMessages((prev) => [...prev, { role: "assistant", text: error.response?.data?.detail || error.friendlyMessage || "AI command failed." }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <GlassPanel title="AI Assistant Chat">
      <div className="chat-list">
        {messages.map((message, index) => (
          <div key={index} className={`chat-message ${message.role}`} style={{ whiteSpace: "pre-line" }}>
            {message.text}
          </div>
        ))}
      </div>
      <div className="prompt-row">
        <input value={prompt} onChange={(e) => setPrompt(e.target.value)} onKeyDown={(e) => e.key === "Enter" && sendCommand()} placeholder="Prompt the AI assistant..." />
        <button className="primary-btn" onClick={sendCommand} disabled={loading}>{loading ? "Running..." : "Send"}</button>
      </div>
    </GlassPanel>
  );
}
