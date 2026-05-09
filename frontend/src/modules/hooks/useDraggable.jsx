import { useCallback, useRef, useState } from "react";

export default function useDraggable(initialPosition = { x: 24, y: 24 }) {
  const [position, setPosition] = useState(initialPosition);
  const [dragging, setDragging] = useState(false);
  const offsetRef = useRef({ x: 0, y: 0 });

  const onMouseDown = useCallback((event) => {
    setDragging(true);
    offsetRef.current = {
      x: event.clientX - position.x,
      y: event.clientY - position.y,
    };
  }, [position.x, position.y]);

  const onMouseMove = useCallback((event) => {
    if (!dragging) return;
    setPosition({
      x: event.clientX - offsetRef.current.x,
      y: event.clientY - offsetRef.current.y,
    });
  }, [dragging]);

  const onMouseUp = useCallback(() => {
    setDragging(false);
  }, []);

  return {
    position,
    dragging,
    onMouseDown,
    onMouseMove,
    onMouseUp,
  };
}
