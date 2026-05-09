import React, { useEffect, useRef, useState, useCallback } from 'react';
import { fabric } from 'fabric';
import { useApp } from '../../context/AppContext';
import {
  FiType, FiCopy, FiArrowUp, FiArrowDown, FiTrash2,
  FiSquare, FiCircle, FiTriangle, FiImage, FiMousePointer,
  FiRotateCcw, FiRotateCw
} from 'react-icons/fi';
import './EditorCanvas.css';

const EditorCanvas = ({ imageUrl, onImageChange, activeTool, drawSettings, onCanvasReady }) => {
  const canvasRef = useRef(null);
  const fabricCanvasRef = useRef(null);
  const {
    zoom, setZoom, layers, addNotification,
    saveCanvasState, canvasUndo, canvasRedo, canvasHistoryRef, canvasHistoryIndexRef
  } = useApp();
  const [selectedObjects, setSelectedObjects] = useState([]);
  const [canvasSize, setCanvasSize] = useState({ width: 800, height: 600 });

  const saveState = useCallback(() => {
    if (fabricCanvasRef.current) {
      const json = fabricCanvasRef.current.toJSON();
      saveCanvasState(JSON.stringify(json));
    }
  }, [saveCanvasState]);

  useEffect(() => {
    if (!canvasRef.current) return;

    const container = canvasRef.current.parentElement;
    const w = container ? Math.min(container.clientWidth - 32, 900) : 800;
    const h = Math.min(window.innerHeight * 0.6, 600);

    const fabricCanvas = new fabric.Canvas(canvasRef.current, {
      width: w,
      height: h,
      backgroundColor: '#1a1a2e',
      preserveObjectStacking: true,
      selection: true,
      selectionColor: 'rgba(0, 232, 122, 0.15)',
      selectionBorderColor: '#00e87a',
      selectionLineWidth: 1,
    });

    fabricCanvasRef.current = fabricCanvas;
    setCanvasSize({ width: w, height: h });

    // Enable uniform scaling by default
    fabricCanvas.uniformScaling = true;

    // Load image if provided
    if (imageUrl) {
      fabric.Image.fromURL(
        imageUrl,
        (img) => {
          const scale = Math.min(
            (fabricCanvas.width * 0.9) / img.width,
            (fabricCanvas.height * 0.9) / img.height,
            1
          );
          img.scale(scale);
          img.set({
            left: (fabricCanvas.width - img.width * scale) / 2,
            top: (fabricCanvas.height - img.height * scale) / 2,
            selectable: true,
            name: 'Background Image',
            id: 'bg-image',
          });
          fabricCanvas.add(img);
          fabricCanvas.sendToBack(img);
          fabricCanvas.renderAll();
          saveState();
          if (onCanvasReady) onCanvasReady(fabricCanvas);
        },
        { crossOrigin: 'anonymous' }
      );
    }

    // Multi-selection handling
    fabricCanvas.on('selection:created', (e) => {
      const objs = e.selected || [];
      setSelectedObjects(objs.map(o => o.name || o.type));
    });

    fabricCanvas.on('selection:updated', (e) => {
      const objs = e.selected || [];
      setSelectedObjects(objs.map(o => o.name || o.type));
    });

    fabricCanvas.on('selection:cleared', () => {
      setSelectedObjects([]);
    });

    // Save state on modifications
    let debounceTimer;
    const handleModified = () => {
      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(() => {
        saveState();
        if (onImageChange) {
          onImageChange(fabricCanvas.toDataURL({ format: 'png' }));
        }
      }, 300);
    };

    fabricCanvas.on('object:modified', handleModified);
    fabricCanvas.on('object:added', handleModified);
    fabricCanvas.on('object:removed', handleModified);

    // Keyboard shortcuts
    const handleKeyDown = (e) => {
      if (e.key === 'Delete' || e.key === 'Backspace') {
        const active = fabricCanvas.getActiveObjects();
        if (active.length > 0) {
          active.forEach(obj => fabricCanvas.remove(obj));
          fabricCanvas.discardActiveObject();
          fabricCanvas.renderAll();
          saveState();
        }
      }
      if ((e.ctrlKey || e.metaKey) && e.key === 'z' && !e.shiftKey) {
        e.preventDefault();
        handleUndo();
      }
      if ((e.ctrlKey || e.metaKey) && (e.key === 'y' || (e.shiftKey && e.key === 'z'))) {
        e.preventDefault();
        handleRedo();
      }
      if ((e.ctrlKey || e.metaKey) && e.key === 'd') {
        e.preventDefault();
        duplicateSelected();
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    // Resize handler
    const handleResize = () => {
      if (container) {
        const newW = Math.min(container.clientWidth - 32, 900);
        fabricCanvas.setWidth(newW);
        fabricCanvas.renderAll();
        setCanvasSize(prev => ({ ...prev, width: newW }));
      }
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('resize', handleResize);
      clearTimeout(debounceTimer);
      fabricCanvas.dispose();
    };
  }, [imageUrl]);

  // Handle zoom
  useEffect(() => {
    if (fabricCanvasRef.current) {
      fabricCanvasRef.current.setZoom(zoom / 100);
      fabricCanvasRef.current.renderAll();
    }
  }, [zoom]);

  // Handle drawing tool
  useEffect(() => {
    if (!fabricCanvasRef.current || !activeTool) return;
    const canvas = fabricCanvasRef.current;

    canvas.isDrawingMode = false;
    canvas.selection = true;
    canvas.defaultCursor = 'default';

    if (['pencil', 'brush', 'eraser'].includes(activeTool)) {
      canvas.isDrawingMode = true;
      canvas.freeDrawingBrush = new fabric.PencilBrush(canvas);
      canvas.freeDrawingBrush.width = drawSettings?.size || 5;
      canvas.freeDrawingBrush.color = activeTool === 'eraser'
        ? '#1a1a2e'
        : (drawSettings?.color || '#000000');
      if (activeTool === 'brush') {
        canvas.freeDrawingBrush.shadow = new fabric.Shadow({
          blur: drawSettings?.size || 5,
          offsetX: 0,
          offsetY: 0,
          color: drawSettings?.color || '#000000',
        });
      } else {
        canvas.freeDrawingBrush.shadow = null;
      }
    } else if (activeTool === 'select') {
      canvas.selection = true;
    } else {
      canvas.selection = false;
    }

    canvas.renderAll();
  }, [activeTool, drawSettings]);

  const handleUndo = () => {
    const state = canvasUndo();
    if (state && fabricCanvasRef.current) {
      fabricCanvasRef.current.loadFromJSON(JSON.parse(state), () => {
        fabricCanvasRef.current.renderAll();
        addNotification('Undo', 'info');
      });
    }
  };

  const handleRedo = () => {
    const state = canvasRedo();
    if (state && fabricCanvasRef.current) {
      fabricCanvasRef.current.loadFromJSON(JSON.parse(state), () => {
        fabricCanvasRef.current.renderAll();
        addNotification('Redo', 'info');
      });
    }
  };

  const addText = (text = 'Add text here') => {
    if (!fabricCanvasRef.current) return;
    const fabricText = new fabric.Text(text, {
      left: canvasSize.width / 2 - 60,
      top: canvasSize.height / 2 - 15,
      fontSize: 24,
      fill: '#ffffff',
      editable: true,
      name: 'Text',
      fontFamily: 'Arial',
      fontWeight: 'normal',
    });
    fabricCanvasRef.current.add(fabricText);
    fabricCanvasRef.current.setActiveObject(fabricText);
    fabricCanvasRef.current.renderAll();
    saveState();
    addNotification('Text added', 'info');
  };

  const addShape = (type) => {
    if (!fabricCanvasRef.current) return;
    let shape;
    const commonProps = {
      left: canvasSize.width / 2 - 50,
      top: canvasSize.height / 2 - 50,
      fill: drawSettings?.color || '#00e87a',
      stroke: '#ffffff',
      strokeWidth: 2,
      name: type,
      selectable: true,
    };

    switch (type) {
      case 'rectangle':
        shape = new fabric.Rect({ ...commonProps, width: 100, height: 80, rx: 4, ry: 4 });
        break;
      case 'circle':
        shape = new fabric.Circle({ ...commonProps, radius: 50 });
        break;
      case 'triangle':
        shape = new fabric.Triangle({ ...commonProps, width: 100, height: 100 });
        break;
      default:
        return;
    }

    fabricCanvasRef.current.add(shape);
    fabricCanvasRef.current.setActiveObject(shape);
    fabricCanvasRef.current.renderAll();
    saveState();
    addNotification(`${type} added`, 'info');
  };

  const deleteSelected = () => {
    if (!fabricCanvasRef.current) return;
    const activeObjects = fabricCanvasRef.current.getActiveObjects();
    if (activeObjects.length > 0) {
      activeObjects.forEach(obj => fabricCanvasRef.current.remove(obj));
      fabricCanvasRef.current.discardActiveObject();
      fabricCanvasRef.current.renderAll();
      saveState();
      addNotification(`${activeObjects.length} object(s) deleted`, 'info');
    } else {
      addNotification('Please select object(s) to delete', 'warning');
    }
  };

  const duplicateSelected = () => {
    if (!fabricCanvasRef.current) return;
    const activeObjects = fabricCanvasRef.current.getActiveObjects();
    if (activeObjects.length > 0) {
      activeObjects.forEach(obj => {
        obj.clone((cloned) => {
          cloned.set({
            left: obj.left + 15,
            top: obj.top + 15,
          });
          fabricCanvasRef.current.add(cloned);
        });
      });
      fabricCanvasRef.current.renderAll();
      saveState();
      addNotification('Objects duplicated', 'info');
    } else {
      addNotification('Please select object(s) to duplicate', 'warning');
    }
  };

  const bringToFront = () => {
    if (!fabricCanvasRef.current) return;
    const activeObjects = fabricCanvasRef.current.getActiveObjects();
    activeObjects.forEach(obj => fabricCanvasRef.current.bringToFront(obj));
    fabricCanvasRef.current.renderAll();
    saveState();
  };

  const sendToBack = () => {
    if (!fabricCanvasRef.current) return;
    const activeObjects = fabricCanvasRef.current.getActiveObjects();
    activeObjects.forEach(obj => fabricCanvasRef.current.sendToBack(obj));
    fabricCanvasRef.current.renderAll();
    saveState();
  };

  const clearCanvas = () => {
    if (!fabricCanvasRef.current) return;
    if (window.confirm('Clear all objects from canvas?')) {
      fabricCanvasRef.current.clear();
      fabricCanvasRef.current.backgroundColor = '#1a1a2e';
      fabricCanvasRef.current.renderAll();
      saveState();
      addNotification('Canvas cleared', 'info');
    }
  };

  const exportCanvas = (format = 'png', quality = 1) => {
    if (!fabricCanvasRef.current) return null;
    return fabricCanvasRef.current.toDataURL({
      format,
      quality,
      multiplier: 2,
    });
  };

  return (
    <div className="editor-canvas-wrapper">
      <div className="canvas-toolbar">
        <div className="toolbar-group">
          <button onClick={() => addText()} className="canvas-btn" title="Add Text (T)">
            <FiType size={14} /> Text
          </button>
          <button onClick={() => addShape('rectangle')} className="canvas-btn" title="Rectangle">
            <FiSquare size={14} /> Rect
          </button>
          <button onClick={() => addShape('circle')} className="canvas-btn" title="Circle">
            <FiCircle size={14} /> Circle
          </button>
          <button onClick={() => addShape('triangle')} className="canvas-btn" title="Triangle">
            <FiTriangle size={14} /> Tri
          </button>
        </div>
        <div className="toolbar-divider" />
        <div className="toolbar-group">
          <button onClick={handleUndo} className="canvas-btn" title="Undo (Ctrl+Z)">
            <FiRotateCcw size={14} /> Undo
          </button>
          <button onClick={handleRedo} className="canvas-btn" title="Redo (Ctrl+Y)">
            <FiRotateCw size={14} /> Redo
          </button>
          <button onClick={duplicateSelected} className="canvas-btn" title="Duplicate (Ctrl+D)">
            <FiCopy size={14} /> Copy
          </button>
        </div>
        <div className="toolbar-divider" />
        <div className="toolbar-group">
          <button onClick={bringToFront} className="canvas-btn" title="Bring to Front">
            <FiArrowUp size={14} /> Front
          </button>
          <button onClick={sendToBack} className="canvas-btn" title="Send to Back">
            <FiArrowDown size={14} /> Back
          </button>
        </div>
        <div className="toolbar-divider" />
        <div className="toolbar-group">
          <button onClick={deleteSelected} className="canvas-btn delete-btn" title="Delete (Del)">
            <FiTrash2 size={14} /> Delete
          </button>
          <button onClick={clearCanvas} className="canvas-btn danger-btn" title="Clear All">
            Clear
          </button>
        </div>
      </div>

      <div className="canvas-container">
        <canvas
          ref={canvasRef}
          className="fabric-canvas"
        />
      </div>

      <div className="canvas-info">
        <span className="canvas-zoom">Zoom: {zoom}%</span>
        <span className="canvas-objects">
          {selectedObjects.length > 0 ? `${selectedObjects.length} selected` : 'No selection'}
        </span>
        <span className="canvas-size">
          {canvasSize.width} x {canvasSize.height}
        </span>
        <span className="canvas-hint">Del: delete | Ctrl+Z: undo | Ctrl+D: duplicate</span>
      </div>
    </div>
  );
};

export default EditorCanvas;
