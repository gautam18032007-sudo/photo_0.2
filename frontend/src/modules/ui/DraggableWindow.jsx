import { useEffect } from "react";
import { motion } from "framer-motion";
import { X } from "lucide-react";
import useDraggable from "../hooks/useDraggable";

export default function DraggableWindow({
  title,
  initialPosition,
  onClose,
  children,
}) {
  const { position, onMouseDown, onMouseMove, onMouseUp } =
    useDraggable(initialPosition);

  useEffect(() => {
    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("mouseup", onMouseUp);
    return () => {
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseup", onMouseUp);
    };
  }, [onMouseMove, onMouseUp]);

  return (
    <motion.div
      className="draggable-window"
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      style={{
        transform: `translate(${position.x}px, ${position.y}px)`,
      }}
    >
      <div className="draggable-window-bar" onMouseDown={onMouseDown}>
        <strong>{title}</strong>
        <button className="icon-btn subtle" onClick={onClose} aria-label="Close panel">
          <X size={16} />
        </button>
      </div>
      <div className="draggable-window-content">{children}</div>
    </motion.div>
  );
}
