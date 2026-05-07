import { useState, useCallback } from "react";

export default function useEditor() {
  const [layers, setLayers] = useState([]);
  const [history, setHistory] = useState([]);
  const [activeLayer, setActiveLayer] = useState(null);

  const addLayer = useCallback((file, url, fileType) => {
    const newLayer = {
      id: Date.now(),
      name: file.name || "Untitled",
      src: url,
      type: fileType || "image",
      x: 50, y: 50, width: 300, height: 200,
      visible: true, opacity: 1,
    };
    setLayers(prev => [...prev, newLayer]);
    setActiveLayer(newLayer.id);
    setHistory(prev => [...prev, { action: "add_layer", layerId: newLayer.id, time: Date.now() }]);
    return newLayer;
  }, []);

  const removeLayer = useCallback((id) => {
    setLayers(prev => prev.filter(l => l.id !== id));
    setHistory(prev => [...prev, { action: "remove_layer", layerId: id, time: Date.now() }]);
    if (activeLayer === id) setActiveLayer(null);
  }, [activeLayer]);

  const updateLayer = useCallback((id, updates) => {
    setLayers(prev => prev.map(l => l.id === id ? { ...l, ...updates } : l));
  }, []);

  const reorderLayers = useCallback((fromIndex, toIndex) => {
    setLayers(prev => {
      const newLayers = [...prev];
      const [moved] = newLayers.splice(fromIndex, 1);
      newLayers.splice(toIndex, 0, moved);
      return newLayers;
    });
  }, []);

  return { layers, history, activeLayer, addLayer, removeLayer, updateLayer, reorderLayers, setActiveLayer };
}
