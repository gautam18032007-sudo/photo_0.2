import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  FiImage, FiFile, FiDownload, FiSave,
  FiMaximize, FiMinimize, FiCheck
} from 'react-icons/fi';
import './ExportPanel.css';

const ExportPanel = ({ imageUrl, onExportCanvas }) => {
  const { addNotification, currentFile, setEditedImage } = useApp();
  const [format, setFormat] = useState('png');
  const [quality, setQuality] = useState(0.92);
  const [scale, setScale] = useState(2);
  const [exporting, setExporting] = useState(false);

  const handleExport = async () => {
    setExporting(true);
    try {
      let exportUrl = imageUrl;

      if (onExportCanvas) {
        exportUrl = onExportCanvas(format, quality);
      }

      if (!exportUrl) {
        addNotification('Nothing to export', 'error');
        setExporting(false);
        return;
      }

      // Create high-quality export canvas
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.src = exportUrl;

      await new Promise((resolve, reject) => {
        img.onload = resolve;
        img.onerror = reject;
      });

      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth * scale;
      canvas.height = img.naturalHeight * scale;
      const ctx = canvas.getContext('2d');

      if (format === 'jpeg') {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }

      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

      const mimeType = format === 'jpeg' ? 'image/jpeg' : 'image/png';
      const dataUrl = canvas.toDataURL(mimeType, quality);

      const link = document.createElement('a');
      const originalName = currentFile?.name?.replace(/\.[^/.]+$/, '') || 'edited-image';
      link.download = `${originalName}-export.${format}`;
      link.href = dataUrl;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      setEditedImage(dataUrl);
      addNotification(`Exported as ${format.toUpperCase()} (${scale}x)`, 'success');
    } catch (e) {
      addNotification('Export failed', 'error');
      console.error(e);
    } finally {
      setExporting(false);
    }
  };

  const handleSaveProject = () => {
    try {
      const project = {
        version: '1.0',
        timestamp: new Date().toISOString(),
        imageUrl,
        format,
        quality,
        scale,
        fileName: currentFile?.name || 'untitled',
      };
      const blob = new Blob([JSON.stringify(project, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.download = `${currentFile?.name?.replace(/\.[^/.]+$/, '') || 'project'}.aiproj`;
      link.href = url;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      addNotification('Project saved', 'success');
    } catch (e) {
      addNotification('Save failed', 'error');
    }
  };

  const formats = [
    { id: 'png', label: 'PNG', icon: <FiImage size={14} />, desc: 'Lossless, transparent' },
    { id: 'jpeg', label: 'JPEG', icon: <FiFile size={14} />, desc: 'Compressed, smaller' },
  ];

  const scales = [
    { id: 1, label: '1x', desc: 'Original' },
    { id: 2, label: '2x', desc: 'High quality' },
    { id: 3, label: '3x', desc: 'Ultra HD' },
  ];

  return (
    <div className="export-panel">
      <div className="export-header">
        <h3>Export</h3>
      </div>

      <div className="export-section">
        <label className="export-section-label">Format</label>
        <div className="export-options">
          {formats.map((f) => (
            <button
              key={f.id}
              className={`export-option ${format === f.id ? 'active' : ''}`}
              onClick={() => setFormat(f.id)}
            >
              <span className="export-option-icon">{f.icon}</span>
              <div className="export-option-info">
                <span className="export-option-label">{f.label}</span>
                <span className="export-option-desc">{f.desc}</span>
              </div>
            </button>
          ))}
        </div>
      </div>

      {format === 'jpeg' && (
        <div className="export-section">
          <div className="export-slider-header">
            <label className="export-section-label">Quality</label>
            <span className="export-slider-value">{Math.round(quality * 100)}%</span>
          </div>
          <input
            type="range"
            min="0.1"
            max="1"
            step="0.05"
            value={quality}
            onChange={(e) => setQuality(parseFloat(e.target.value))}
            className="export-slider"
          />
        </div>
      )}

      <div className="export-section">
        <label className="export-section-label">Resolution</label>
        <div className="export-scale-options">
          {scales.map((s) => (
            <button
              key={s.id}
              className={`export-scale-btn ${scale === s.id ? 'active' : ''}`}
              onClick={() => setScale(s.id)}
            >
              <span>{s.label}</span>
              <small>{s.desc}</small>
            </button>
          ))}
        </div>
      </div>

      <div className="export-actions">
        <button
          className="export-btn primary"
          onClick={handleExport}
          disabled={exporting || !imageUrl}
        >
          {exporting ? (
            <span className="export-spinner" />
          ) : (
            <FiDownload size={14} />
          )}
          {exporting ? 'Exporting...' : `Export ${format.toUpperCase()}`}
        </button>
        <button
          className="export-btn secondary"
          onClick={handleSaveProject}
          disabled={!imageUrl}
        >
          <FiSave size={14} />
          Save Project
        </button>
      </div>
    </div>
  );
};

export default ExportPanel;
