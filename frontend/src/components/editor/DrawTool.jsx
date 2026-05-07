import React from 'react';
import { useApp } from '../../context/AppContext';
import {
  FiMousePointer, FiEdit3, FiPenTool, FiTrash2,
  FiSquare, FiCircle, FiTriangle
} from 'react-icons/fi';
import './DrawTool.css';

const tools = [
  { id: 'select', label: 'Select', icon: <FiMousePointer size={14} /> },
  { id: 'pencil', label: 'Pencil', icon: <FiEdit3 size={14} /> },
  { id: 'brush', label: 'Brush', icon: <FiPenTool size={14} /> },
  { id: 'eraser', label: 'Eraser', icon: <FiTrash2 size={14} /> },
];

const DrawTool = ({ onStartDraw, onToolChange }) => {
  const { drawToolData, setDrawToolData } = useApp();

  const handleToolChange = (toolId) => {
    setDrawToolData({ ...drawToolData, tool: toolId });
    if (onToolChange) onToolChange(toolId);
  };

  return (
    <div className="draw-tool">
      <div className="draw-header">
        <h3>Drawing Tools</h3>
      </div>

      <div className="draw-section">
        <label className="draw-section-label">Tool</label>
        <div className="draw-tool-grid">
          {tools.map((t) => (
            <button
              key={t.id}
              className={`draw-tool-btn ${drawToolData.tool === t.id ? 'active' : ''}`}
              onClick={() => handleToolChange(t.id)}
              title={t.label}
            >
              {t.icon}
              <span>{t.label}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="draw-section">
        <label className="draw-section-label">Brush Color</label>
        <div className="color-picker-row">
          <input
            type="color"
            value={drawToolData.color}
            onChange={(e) => setDrawToolData({ ...drawToolData, color: e.target.value })}
            className="color-picker-input"
          />
          <span className="color-value">{drawToolData.color}</span>
        </div>
        <div className="color-presets">
          {['#000000', '#ffffff', '#ff5f57', '#febc2e', '#28c840', '#38c4ff', '#00e87a', '#ff6b9d'].map((c) => (
            <button
              key={c}
              className={`color-preset ${drawToolData.color === c ? 'active' : ''}`}
              style={{ backgroundColor: c }}
              onClick={() => setDrawToolData({ ...drawToolData, color: c })}
              title={c}
            />
          ))}
        </div>
      </div>

      <div className="draw-section">
        <div className="draw-slider-header">
          <label className="draw-section-label">Brush Size</label>
          <span className="draw-slider-value">{drawToolData.size}px</span>
        </div>
        <input
          type="range"
          min="1"
          max="100"
          value={drawToolData.size}
          onChange={(e) => setDrawToolData({ ...drawToolData, size: parseInt(e.target.value) })}
          className="draw-slider"
        />
      </div>

      <div className="draw-section">
        <div className="draw-slider-header">
          <label className="draw-section-label">Opacity</label>
          <span className="draw-slider-value">{Math.round((drawToolData.opacity || 1) * 100)}%</span>
        </div>
        <input
          type="range"
          min="0.1"
          max="1"
          step="0.05"
          value={drawToolData.opacity || 1}
          onChange={(e) => setDrawToolData({ ...drawToolData, opacity: parseFloat(e.target.value) })}
          className="draw-slider"
        />
      </div>

      <div className="draw-section">
        <label className="draw-section-label">Brush Preview</label>
        <div className="brush-preview-area">
          <div
            className="brush-preview-dot"
            style={{
              backgroundColor: drawToolData.tool === 'eraser' ? '#ffffff' : drawToolData.color,
              width: `${Math.min(drawToolData.size, 60)}px`,
              height: `${Math.min(drawToolData.size, 60)}px`,
              opacity: drawToolData.tool === 'eraser' ? 1 : (drawToolData.opacity || 1),
              borderRadius: drawToolData.tool === 'eraser' ? '0' : '50%',
            }}
          />
        </div>
      </div>

      {onStartDraw && (
        <button className="start-draw-btn" onClick={onStartDraw}>
          Start Drawing
        </button>
      )}
    </div>
  );
};

export default DrawTool;
