import DraggableWindow from "../ui/DraggableWindow";
import AIAssistantPanel from "./AIAssistantPanel";

export default function FloatingAssistantPanel({ open, onClose }) {
  if (!open) return null;
  return (
    <DraggableWindow
      title="Floating AI Assistant"
      initialPosition={{ x: 740, y: 120 }}
      onClose={onClose}
    >
      <AIAssistantPanel />
    </DraggableWindow>
  );
}
