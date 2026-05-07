import React from 'react';
import { useApp } from '../../context/AppContext';
import {
  FiEye, FiEyeOff, FiLock, FiUnlock,
  FiArrowUp, FiArrowDown, FiTrash2, FiImage
} from 'react-icons/fi';
import './LayersPanel.css';

const LayersPanel = () => {
  const {
    layers,
    selectedLayerId,
    setSelectedLayerId,
    toggleLayerVisibility,
    toggleLayerLock,
    moveLayerUp,
    moveLayerDown,
    deleteLayer,
    addNotification
  } = useApp();

  const handleDelete = (layerId, e) => {
    e.stopPropagation();
    deleteLayer(layerId);
    addNotification('Layer deleted', 'info');
  };

  const handleToggleVisibility = (layerId, e) => {
    e.stopPropagation();
    toggleLayerVisibility(layerId);
  };

  const handleToggleLock = (layerId, e) => {
    e.stopPropagation();
    toggleLayerLock(layerId);
  };

  const handleMoveUp = (layerId, e) => {
    e.stopPropagation();
    moveLayerUp(layerId);
  };

  const handleMoveDown = (layerId, e) => {
    e.stopPropagation();
    moveLayerDown(layerId);
  };

  return (
    <div className="layers-panel">
      <div className="layers-header">
        <h3>Layers</h3>
        <span className="layers-count">{layers.length}</span>
      </div>

      <div className="layers-list">
        {layers.length === 0 && (
          <div className="layers-empty">
            <FiImage size={24} />
            <p>No layers yet</p>
            <span>Upload an image to start</span>
          </div>
        )}

        {layers.map((layer, index) => (
          <div
            key={layer.id}
            className={`layer-item ${selectedLayerId === layer.id ? 'active' : ''} ${!layer.visible ? 'hidden' : ''} ${layer.locked ? 'locked' : ''}`}
            onClick={() => setSelectedLayerId(layer.id)}
          >
            <div className="layer-thumbnail">
              {layer.src ? (
                <img src={layer.src} alt={layer.name} />
              ) : (
                <div className="layer-thumb-placeholder">{layer.type?.charAt(0).toUpperCase() || '?'}</div>
              )}
            </div>

            <div className="layer-info">
              <span className="layer-name">{layer.name || `Layer ${index + 1}`}</span>
              <span className="layer-meta">
                {layer.type} {layer.opacity !== undefined && `· ${layer.opacity}%`}
              </span>
            </div>

            <div className="layer-actions">
              <button
                className="layer-action-btn"
                onClick={(e) => handleToggleVisibility(layer.id, e)}
                title={layer.visible ? 'Hide layer' : 'Show layer'}
              >
                {layer.visible ? <FiEye size={14} /> : <FiEyeOff size={14} />}
              </button>
              <button
                className="layer-action-btn"
                onClick={(e) => handleToggleLock(layer.id, e)}
                title={layer.locked ? 'Unlock layer' : 'Lock layer'}
              >
                {layer.locked ? <FiLock size={14} /> : <FiUnlock size={14} />}
              </button>
              <button
                className="layer-action-btn"
                onClick={(e) => handleMoveUp(layer.id, e)}
                title="Move up"
                disabled={index === 0}
              >
                <FiArrowUp size={14} />
              </button>
              <button
                className="layer-action-btn"
                onClick={(e) => handleMoveDown(layer.id, e)}
                title="Move down"
                disabled={index === layers.length - 1}
              >
                <FiArrowDown size={14} />
              </button>
              <button
                className="layer-action-btn delete"
                onClick={(e) => handleDelete(layer.id, e)}
                title="Delete layer"
              >
                <FiTrash2 size={14} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default LayersPanel;
