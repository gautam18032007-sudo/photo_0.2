import React, { useState, useRef } from 'react';
import { useApp } from '../../context/AppContext';
import { FiUploadCloud } from 'react-icons/fi';
import './DragUpload.css';

const DragUpload = ({ onImageUpload }) => {
  const { addNotification, setUploadProgress, setIsUploading } = useApp();
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef(null);

  const handleDragEnter = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const processFile = (file) => {
    if (!file.type.startsWith('image/')) {
      addNotification('Please upload an image file', 'error');
      return;
    }

    const maxSize = (import.meta.env.VITE_MAX_FILE_SIZE || 500) * 1024 * 1024;
    if (file.size > maxSize) {
      addNotification(`File size exceeds ${import.meta.env.VITE_MAX_FILE_SIZE}MB limit`, 'error');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const imageData = {
        name: file.name,
        size: file.size,
        type: file.type,
        data: e.target.result, // Base64 data URL
      };
      onImageUpload(imageData);
      addNotification('Image loaded successfully', 'success');
    };
    reader.onerror = () => {
      addNotification('Failed to read image file', 'error');
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    const files = e.dataTransfer.files;
    if (files.length > 0) {
      processFile(files[0]);
    }
  };

  const handleFileSelect = (e) => {
    const files = e.target.files;
    if (files.length > 0) {
      processFile(files[0]);
    }
  };

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div
      className={`drag-upload ${isDragging ? 'dragging' : ''}`}
      onDragEnter={handleDragEnter}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      onClick={handleClick}
    >
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileSelect}
        style={{ display: 'none' }}
      />
      <FiUploadCloud size={48} className="upload-icon" />
      <h3>Drag & Drop Your Image</h3>
      <p>or click to browse</p>
      <small>Supported formats: JPG, PNG, WebP, GIF, BMP</small>
      <small className="file-limit">
        Max file size: {import.meta.env.VITE_MAX_FILE_SIZE || 500}MB
      </small>
    </div>
  );
};

export default DragUpload;
