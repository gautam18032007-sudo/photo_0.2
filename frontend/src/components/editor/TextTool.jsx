import React from 'react';
import { useApp } from '../../context/AppContext';
import './TextTool.css';

const TextTool = ({ onAddText }) => {
  const { textToolData, setTextToolData } = useApp();

  return (
    <div className="text-tool">
      <h3>Text Tool</h3>

      <div className="text-control">
        <label>Text Content</label>
        <textarea
          value={textToolData.text}
          onChange={(e) => setTextToolData({ ...textToolData, text: e.target.value })}
          className="text-input"
          rows="3"
        />
      </div>

      <div className="text-control">
        <label>Font Size</label>
        <input
          type="range"
          min="10"
          max="96"
          value={textToolData.fontSize}
          onChange={(e) => setTextToolData({ ...textToolData, fontSize: parseInt(e.target.value) })}
          className="text-slider"
        />
        <span>{textToolData.fontSize}px</span>
      </div>

      <div className="text-control">
        <label>Text Color</label>
        <input
          type="color"
          value={textToolData.color}
          onChange={(e) => setTextToolData({ ...textToolData, color: e.target.value })}
          className="color-picker"
        />
      </div>

      <div className="text-control">
        <label className="checkbox-label">
          <input
            type="checkbox"
            checked={textToolData.bold}
            onChange={(e) => setTextToolData({ ...textToolData, bold: e.target.checked })}
          />
          Bold
        </label>
        <label className="checkbox-label">
          <input
            type="checkbox"
            checked={textToolData.italic}
            onChange={(e) => setTextToolData({ ...textToolData, italic: e.target.checked })}
          />
          Italic
        </label>
      </div>

      <button className="add-text-btn" onClick={onAddText}>
        Add Text to Canvas
      </button>
    </div>
  );
};

export default TextTool;
