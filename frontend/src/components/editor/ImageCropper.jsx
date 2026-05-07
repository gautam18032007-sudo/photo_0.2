import React, { useState, useCallback } from 'react';
import Cropper from 'react-easy-crop';
import { useApp } from '../../context/AppContext';
import { FiRotateCcw, FiRotateCw, FiZoomIn, FiZoomOut, FiGrid, FiMaximize } from 'react-icons/fi';
import './ImageCropper.css';

const ImageCropper = ({ imageUrl, onCropComplete, onCancel }) => {
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [croppedArea, setCroppedArea] = useState(null);
  const [aspect, setAspect] = useState(null);
  const [showPreview, setShowPreview] = useState(false);
  const [previewImage, setPreviewImage] = useState(null);
  const { addNotification } = useApp();

  const handleCropComplete = useCallback((croppedArea, croppedAreaPixels) => {
    setCroppedArea(croppedAreaPixels);
  }, []);

  const getCroppedImg = useCallback((imageSrc, pixelCrop, rotation = 0) => {
    return new Promise((resolve, reject) => {
      const image = new Image();
      image.src = imageSrc;
      image.crossOrigin = 'anonymous';
      image.onload = () => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        const maxSize = Math.max(image.width, image.height);
        const safeArea = 2 * ((maxSize / 2) * Math.sqrt(2));

        canvas.width = safeArea;
        canvas.height = safeArea;

        ctx.translate(safeArea / 2, safeArea / 2);
        ctx.rotate((rotation * Math.PI) / 180);
        ctx.translate(-safeArea / 2, -safeArea / 2);

        ctx.drawImage(
          image,
          safeArea / 2 - image.width * 0.5,
          safeArea / 2 - image.height * 0.5
        );

        const data = ctx.getImageData(0, 0, safeArea, safeArea);

        canvas.width = pixelCrop.width;
        canvas.height = pixelCrop.height;

        ctx.putImageData(
          data,
          0 - safeArea / 2 + image.width * 0.5 - pixelCrop.x,
          0 - safeArea / 2 + image.height * 0.5 - pixelCrop.y
        );

        resolve(canvas.toDataURL('image/png'));
      };
      image.onerror = reject;
    });
  }, []);

  const handlePreview = async () => {
    if (!croppedArea) {
      addNotification('Please select crop area first', 'warning');
      return;
    }
    try {
      const preview = await getCroppedImg(imageUrl, croppedArea, rotation);
      setPreviewImage(preview);
      setShowPreview(true);
    } catch (e) {
      addNotification('Preview generation failed', 'error');
    }
  };

  const handleApplyCrop = async () => {
    if (!croppedArea) {
      addNotification('Please select crop area', 'warning');
      return;
    }
    try {
      const croppedImageUrl = await getCroppedImg(imageUrl, croppedArea, rotation);
      onCropComplete(croppedImageUrl);
      addNotification('Image cropped successfully', 'success');
    } catch (e) {
      addNotification('Crop failed', 'error');
    }
  };

  const handleRotateLeft = () => setRotation((prev) => prev - 90);
  const handleRotateRight = () => setRotation((prev) => prev + 90);
  const handleZoomIn = () => setZoom((prev) => Math.min(prev + 0.2, 3));
  const handleZoomOut = () => setZoom((prev) => Math.max(prev - 0.2, 1));

  const aspects = [
    { label: 'Free', value: null, icon: <FiMaximize size={14} /> },
    { label: '1:1', value: 1 },
    { label: '4:3', value: 4 / 3 },
    { label: '16:9', value: 16 / 9 },
    { label: '3:4', value: 3 / 4 },
  ];

  return (
    <div className="image-cropper">
      <div className="cropper-toolbar">
        <div className="aspect-ratios">
          {aspects.map((a) => (
            <button
              key={a.label}
              className={`aspect-btn ${aspect === a.value ? 'active' : ''}`}
              onClick={() => setAspect(a.value)}
              title={`Aspect ${a.label}`}
            >
              {a.icon || a.label}
            </button>
          ))}
        </div>
        <div className="rotate-controls">
          <button className="rotate-btn" onClick={handleRotateLeft} title="Rotate Left">
            <FiRotateCcw size={16} />
          </button>
          <span className="rotate-value">{rotation}°</span>
          <button className="rotate-btn" onClick={handleRotateRight} title="Rotate Right">
            <FiRotateCw size={16} />
          </button>
        </div>
      </div>

      <div className="cropper-container">
        <Cropper
          image={imageUrl}
          crop={crop}
          zoom={zoom}
          rotation={rotation}
          onCropChange={setCrop}
          onZoomChange={setZoom}
          onRotationChange={setRotation}
          onCropComplete={handleCropComplete}
          aspect={aspect}
          cropShape="rect"
          showGrid={true}
        />
      </div>

      <div className="cropper-controls">
        <div className="zoom-control-row">
          <button className="icon-btn" onClick={handleZoomOut} title="Zoom Out">
            <FiZoomOut size={16} />
          </button>
          <input
            type="range"
            min="1"
            max="3"
            step="0.1"
            value={zoom}
            onChange={(e) => setZoom(parseFloat(e.target.value))}
            className="zoom-slider"
          />
          <button className="icon-btn" onClick={handleZoomIn} title="Zoom In">
            <FiZoomIn size={16} />
          </button>
          <span className="zoom-value">{(zoom * 100).toFixed(0)}%</span>
        </div>

        <div className="cropper-buttons">
          <button className="btn btn-secondary" onClick={onCancel}>
            Cancel
          </button>
          <button className="btn btn-preview" onClick={handlePreview}>
            Preview
          </button>
          <button className="btn btn-primary" onClick={handleApplyCrop}>
            Apply Crop
          </button>
        </div>
      </div>

      {showPreview && (
        <div className="crop-preview-overlay" onClick={() => setShowPreview(false)}>
          <div className="crop-preview-modal" onClick={(e) => e.stopPropagation()}>
            <h4>Crop Preview</h4>
            <img src={previewImage} alt="Crop preview" className="crop-preview-image" />
            <div className="crop-preview-buttons">
              <button className="btn btn-secondary" onClick={() => setShowPreview(false)}>
                Close
              </button>
              <button className="btn btn-primary" onClick={handleApplyCrop}>
                Confirm Crop
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ImageCropper;
