import React from 'react';
import { useApp } from '../../context/AppContext';
import {
  FiCrop, FiType, FiPenTool, FiSliders, FiLayers,
  FiRotateCcw, FiRotateCw, FiZoomIn, FiZoomOut, FiMaximize,
  FiDownload, FiImage, FiCheckCircle, FiChevronRight, FiUpload
} from 'react-icons/fi';
import './Toolbar.css';

const Toolbar = ({
  onCrop, onFilter, onText, onDraw, onLayers, onExport,
  onUndo, onRedo, onZoomIn, onZoomOut, onZoomFit,
  onNextStage, activeStage, hasImage
}) => {
  const { canUndo, canRedo, zoom, setZoom } = useApp();

  const handleZoomIn = () => {
    const newZoom = Math.min(zoom + 10, 300);
    setZoom(newZoom);
    if (onZoomIn) onZoomIn(newZoom);
  };

  const handleZoomOut = () => {
    const newZoom = Math.max(zoom - 10, 50);
    setZoom(newZoom);
    if (onZoomOut) onZoomOut(newZoom);
  };

  const handleZoomFit = () => {
    setZoom(100);
    if (onZoomFit) onZoomFit(100);
  };

  const stages = [
    { id: 'upload', label: 'Upload', icon: <FiUpload size={14} /> },
    { id: 'crop', label: 'Crop', icon: <FiCrop size={14} /> },
    { id: 'edit', label: 'Edit', icon: <FiPenTool size={14} /> },
    { id: 'export', label: 'Export', icon: <FiDownload size={14} /> },
  ];

  return (
    <div className="toolbar">
      {/* Workflow Stages */}
      <div className="toolbar-section workflow-section">
        <div className="workflow-steps">
          {stages.map((stage, idx) => (
            <React.Fragment key={stage.id}>
              <div className={`workflow-step ${activeStage === stage.id ? 'active' : ''} ${stages.findIndex(s => s.id === activeStage) > idx ? 'completed' : ''}`}>
                <div className="workflow-step-icon">{stage.icon}</div>
                <span className="workflow-step-label">{stage.label}</span>
              </div>
              {idx < stages.length - 1 && (
                <FiChevronRight size={14} className="workflow-arrow" />
              )}
            </React.Fragment>
          ))}
        </div>
        {onNextStage && hasImage && activeStage !== 'export' && (
          <button className="workflow-next-btn" onClick={onNextStage}>
            Next <FiChevronRight size={14} />
          </button>
        )}
      </div>

      <div className="toolbar-divider" />

      {/* Tools */}
      <div className="toolbar-section">
        <h3 className="toolbar-title">Tools</h3>
        <div className="toolbar-group tools-grid">
          <button
            className={`toolbar-btn ${activeStage === 'crop' ? 'active' : ''}`}
            onClick={onCrop}
            title="Crop"
            disabled={!hasImage}
          >
            <FiCrop size={14} /> Crop
          </button>
          <button
            className={`toolbar-btn ${activeStage === 'edit' ? 'active' : ''}`}
            onClick={onText}
            title="Text"
            disabled={!hasImage}
          >
            <FiType size={14} /> Text
          </button>
          <button
            className="toolbar-btn"
            onClick={onDraw}
            title="Draw"
            disabled={!hasImage}
          >
            <FiPenTool size={14} /> Draw
          </button>
          <button
            className="toolbar-btn"
            onClick={onFilter}
            title="Filters"
            disabled={!hasImage}
          >
            <FiSliders size={14} /> Filters
          </button>
          <button
            className="toolbar-btn"
            onClick={onLayers}
            title="Layers"
            disabled={!hasImage}
          >
            <FiLayers size={14} /> Layers
          </button>
        </div>
      </div>

      <div className="toolbar-divider" />

      {/* Edit */}
      <div className="toolbar-section">
        <h3 className="toolbar-title">Edit</h3>
        <div className="toolbar-group">
          <button
            className="toolbar-btn"
            onClick={onUndo}
            disabled={!canUndo}
            title="Undo (Ctrl+Z)"
          >
            <FiRotateCcw size={14} /> Undo
          </button>
          <button
            className="toolbar-btn"
            onClick={onRedo}
            disabled={!canRedo}
            title="Redo (Ctrl+Y)"
          >
            <FiRotateCw size={14} /> Redo
          </button>
        </div>
      </div>

      <div className="toolbar-divider" />

      {/* View */}
      <div className="toolbar-section">
        <h3 className="toolbar-title">View</h3>
        <div className="toolbar-group zoom-group">
          <button className="toolbar-btn icon-only" onClick={handleZoomOut} title="Zoom Out">
            <FiZoomOut size={14} />
          </button>
          <input
            type="range"
            min="50"
            max="300"
            value={zoom}
            onChange={(e) => setZoom(parseInt(e.target.value))}
            className="zoom-slider"
            title="Zoom"
          />
          <button className="toolbar-btn icon-only" onClick={handleZoomIn} title="Zoom In">
            <FiZoomIn size={14} />
          </button>
          <button className="toolbar-btn icon-only" onClick={handleZoomFit} title="Fit">
            <FiMaximize size={14} />
          </button>
          <span className="zoom-display">{zoom}%</span>
        </div>
      </div>

      <div className="toolbar-divider" />

      {/* Export */}
      <div className="toolbar-section">
        <h3 className="toolbar-title">Export</h3>
        <div className="toolbar-group">
          <button
            className="toolbar-btn export-btn"
            onClick={onExport}
            title="Export"
            disabled={!hasImage}
          >
            <FiDownload size={14} /> Export
          </button>
        </div>
      </div>
    </div>
  );
};

export default Toolbar;
