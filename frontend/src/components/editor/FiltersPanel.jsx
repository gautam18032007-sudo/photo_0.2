import React from 'react';
import { useApp } from '../../context/AppContext';
import { FiSun, FiCircle, FiDroplet, FiFeather, FiLayers, FiAperture } from 'react-icons/fi';
import './FiltersPanel.css';

const filterDefs = [
  { key: 'brightness', label: 'Brightness', icon: <FiSun size={14} />, min: 0, max: 2, step: 0.05, format: (v) => `${(v * 100).toFixed(0)}%` },
  { key: 'contrast', label: 'Contrast', icon: <FiCircle size={14} />, min: 0, max: 2, step: 0.05, format: (v) => `${(v * 100).toFixed(0)}%` },
  { key: 'saturation', label: 'Saturation', icon: <FiDroplet size={14} />, min: 0, max: 2, step: 0.05, format: (v) => `${(v * 100).toFixed(0)}%` },
  { key: 'blur', label: 'Blur', icon: <FiFeather size={14} />, min: 0, max: 20, step: 0.5, format: (v) => `${v.toFixed(1)}px` },
  { key: 'sharpen', label: 'Sharpen', icon: <FiAperture size={14} />, min: 0, max: 10, step: 0.5, format: (v) => `${v.toFixed(1)}` },
  { key: 'grayscale', label: 'Grayscale', icon: <FiLayers size={14} />, min: 0, max: 1, step: 0.05, format: (v) => `${(v * 100).toFixed(0)}%` },
];

const FiltersPanel = ({ onApplyFilter, onResetFilters, onPreviewFilter, previewStyle }) => {
  const { filterData, setFilterData, addNotification } = useApp();

  const handleChange = (key, value) => {
    const newData = { ...filterData, [key]: parseFloat(value) };
    setFilterData(newData);
    if (onApplyFilter) onApplyFilter(key, parseFloat(value));
    if (onPreviewFilter) onPreviewFilter(newData);
  };

  const handleReset = () => {
    const defaults = { brightness: 1, contrast: 1, saturation: 1, blur: 0, sharpen: 0, grayscale: 0 };
    setFilterData(defaults);
    if (onResetFilters) onResetFilters(defaults);
    if (onPreviewFilter) onPreviewFilter(defaults);
    addNotification('Filters reset', 'info');
  };

  const getFilterString = () => {
    const filters = [];
    if (filterData.brightness !== 1) filters.push(`brightness(${filterData.brightness})`);
    if (filterData.contrast !== 1) filters.push(`contrast(${filterData.contrast})`);
    if (filterData.saturation !== 1) filters.push(`saturate(${filterData.saturation})`);
    if (filterData.blur > 0) filters.push(`blur(${filterData.blur}px)`);
    if (filterData.grayscale > 0) filters.push(`grayscale(${filterData.grayscale})`);
    return filters.join(' ');
  };

  return (
    <div className="filters-panel">
      <div className="filters-header">
        <h3>Adjustments</h3>
        <button className="filter-reset-btn" onClick={handleReset}>
          Reset
        </button>
      </div>

      {filterDefs.map((def) => (
        <div key={def.key} className="filter-control">
          <div className="filter-label-row">
            <span className="filter-icon">{def.icon}</span>
            <label>{def.label}</label>
            <span className="filter-value">{def.format(filterData[def.key] || 0)}</span>
          </div>
          <input
            type="range"
            min={def.min}
            max={def.max}
            step={def.step}
            value={filterData[def.key] || 0}
            onChange={(e) => handleChange(def.key, e.target.value)}
            className="filter-slider"
          />
        </div>
      ))}

      <div className="filter-summary">
        <div className="filter-preview-box">
          <div className="filter-preview-label">CSS Preview</div>
          <code className="filter-code">{getFilterString() || 'none'}</code>
        </div>
      </div>
    </div>
  );
};

export default FiltersPanel;
