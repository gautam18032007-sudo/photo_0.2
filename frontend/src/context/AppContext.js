import { createContext, useContext, useState, useCallback, useRef } from "react";

const AppContext = createContext();

export function AppProvider({ children }) {
  // ===== Authentication State =====
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem("user");
    return saved ? JSON.parse(saved) : null;
  });
  const [token, setToken] = useState(() => localStorage.getItem("token") || "");

  // ===== File Upload State =====
  const [originalImage, setOriginalImage] = useState(null);
  const [croppedImage, setCroppedImage] = useState(null);
  const [editedImage, setEditedImage] = useState(null);
  const [currentFile, setCurrentFile] = useState(null);
  const [uploadedFiles, setUploadedFiles] = useState([]);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);

  // ===== Workflow State =====
  const [editorMode, setEditorMode] = useState("manual");
  const [activeStage, setActiveStage] = useState("upload");

  // ===== Image Editor State =====
  const [canvasState, setCanvasState] = useState(null);
  const [layers, setLayers] = useState([]);
  const [selectedLayerId, setSelectedLayerId] = useState(null);
  const [zoom, setZoom] = useState(100);

  // ===== Crop State =====
  const [cropperActive, setCropperActive] = useState(false);
  const [cropData, setCropData] = useState(null);
  const [cropRotation, setCropRotation] = useState(0);

  // ===== Tools State =====
  const [activeToolbar, setActiveToolbar] = useState(null);
  const [textToolData, setTextToolData] = useState({
    text: "Add text here",
    fontSize: 24,
    fontFamily: "Arial",
    color: "#000000",
    bold: false,
    italic: false,
  });
  const [drawToolData, setDrawToolData] = useState({
    tool: "pencil",
    color: "#000000",
    size: 5,
    opacity: 1,
  });
  const [filterData, setFilterData] = useState({
    brightness: 1,
    contrast: 1,
    saturation: 1,
    blur: 0,
    grayscale: 0,
    sharpen: 0,
  });

  // ===== UI State =====
  const [globalError, setGlobalError] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingStatus, setProcessingStatus] = useState("");
  const [processingMessage, setProcessingMessage] = useState("");

  // ===== History/Undo-Redo State =====
  const [history, setHistory] = useState([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const canvasHistoryRef = useRef([]);
  const canvasHistoryIndexRef = useRef(-1);

  // ===== Authentication Methods =====
  const login = useCallback((data) => {
    localStorage.setItem("token", data.access_token);
    localStorage.setItem("user", JSON.stringify(data.user));
    setToken(data.access_token);
    setUser(data.user);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setToken("");
    setUser(null);
    resetEditor();
  }, []);

  // ===== Editor Methods =====
  const resetEditor = useCallback(() => {
    setOriginalImage(null);
    setCroppedImage(null);
    setEditedImage(null);
    setCurrentFile(null);
    setCanvasState(null);
    setLayers([]);
    setSelectedLayerId(null);
    setZoom(100);
    setCropperActive(false);
    setCropData(null);
    setCropRotation(0);
    setHistory([]);
    setHistoryIndex(-1);
    setActiveStage("upload");
    canvasHistoryRef.current = [];
    canvasHistoryIndexRef.current = -1;
  }, []);

  // ===== Notification Methods =====
  const addNotification = useCallback((message, type = "info", duration = 3000) => {
    const id = Date.now();
    setNotifications(prev => [...prev, { id, message, type }]);
    if (duration > 0) {
      setTimeout(() => {
        setNotifications(prev => prev.filter(n => n.id !== id));
      }, duration);
    }
    return id;
  }, []);

  const removeNotification = useCallback((id) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  }, []);

  const clearError = useCallback(() => setGlobalError(null), []);

  // ===== History/Undo-Redo Methods =====
  const addToHistory = useCallback((state) => {
    setHistory(prev => {
      const newHistory = [...prev.slice(0, historyIndex + 1), state];
      return newHistory;
    });
    setHistoryIndex(prev => prev + 1);
  }, [historyIndex]);

  const undo = useCallback(() => {
    if (historyIndex > 0) {
      setHistoryIndex(prev => prev - 1);
      return history[historyIndex - 1];
    }
    return null;
  }, [historyIndex, history]);

  const redo = useCallback(() => {
    if (historyIndex < history.length - 1) {
      setHistoryIndex(prev => prev + 1);
      return history[historyIndex + 1];
    }
    return null;
  }, [history.length, historyIndex, history]);

  const canUndo = historyIndex > 0;
  const canRedo = historyIndex < history.length - 1;

  // ===== Canvas History (for Fabric.js) =====
  const saveCanvasState = useCallback((canvasJson) => {
    canvasHistoryRef.current = canvasHistoryRef.current.slice(0, canvasHistoryIndexRef.current + 1);
    canvasHistoryRef.current.push(canvasJson);
    canvasHistoryIndexRef.current += 1;
  }, []);

  const canvasUndo = useCallback(() => {
    if (canvasHistoryIndexRef.current > 0) {
      canvasHistoryIndexRef.current -= 1;
      return canvasHistoryRef.current[canvasHistoryIndexRef.current];
    }
    return null;
  }, []);

  const canvasRedo = useCallback(() => {
    if (canvasHistoryIndexRef.current < canvasHistoryRef.current.length - 1) {
      canvasHistoryIndexRef.current += 1;
      return canvasHistoryRef.current[canvasHistoryIndexRef.current];
    }
    return null;
  }, []);

  const canCanvasUndo = canvasHistoryIndexRef.current > 0;
  const canCanvasRedo = canvasHistoryIndexRef.current < canvasHistoryRef.current.length - 1;

  // ===== Layer Methods =====
  const addLayer = useCallback((layer) => {
    const newLayer = { id: Date.now(), visible: true, locked: false, opacity: 100, ...layer };
    setLayers(prev => [newLayer, ...prev]);
    return newLayer.id;
  }, []);

  const deleteLayer = useCallback((layerId) => {
    setLayers(prev => prev.filter(l => l.id !== layerId));
    if (selectedLayerId === layerId) {
      setSelectedLayerId(null);
    }
  }, [selectedLayerId]);

  const updateLayer = useCallback((layerId, updates) => {
    setLayers(prev => prev.map(l => l.id === layerId ? { ...l, ...updates } : l));
  }, []);

  const toggleLayerVisibility = useCallback((layerId) => {
    setLayers(prev => prev.map(l => l.id === layerId ? { ...l, visible: !l.visible } : l));
  }, []);

  const toggleLayerLock = useCallback((layerId) => {
    setLayers(prev => prev.map(l => l.id === layerId ? { ...l, locked: !l.locked } : l));
  }, []);

  const reorderLayers = useCallback((fromIndex, toIndex) => {
    setLayers(prev => {
      const newLayers = [...prev];
      const [removed] = newLayers.splice(fromIndex, 1);
      newLayers.splice(toIndex, 0, removed);
      return newLayers;
    });
  }, []);

  const moveLayerUp = useCallback((layerId) => {
    setLayers(prev => {
      const idx = prev.findIndex(l => l.id === layerId);
      if (idx <= 0) return prev;
      const newLayers = [...prev];
      [newLayers[idx], newLayers[idx - 1]] = [newLayers[idx - 1], newLayers[idx]];
      return newLayers;
    });
  }, []);

  const moveLayerDown = useCallback((layerId) => {
    setLayers(prev => {
      const idx = prev.findIndex(l => l.id === layerId);
      if (idx < 0 || idx >= prev.length - 1) return prev;
      const newLayers = [...prev];
      [newLayers[idx], newLayers[idx + 1]] = [newLayers[idx + 1], newLayers[idx]];
      return newLayers;
    });
  }, []);

  // Context value
  const value = {
    // Auth
    user,
    token,
    login,
    logout,
    isAuthenticated: !!user && !!token,

    // Images
    originalImage,
    setOriginalImage,
    croppedImage,
    setCroppedImage,
    editedImage,
    setEditedImage,
    currentFile,
    setCurrentFile,

    // Upload
    uploadedFiles,
    setUploadedFiles,
    uploadProgress,
    setUploadProgress,
    isUploading,
    setIsUploading,

    // Workflow
    editorMode,
    setEditorMode,
    activeStage,
    setActiveStage,

    // Canvas & Layers
    canvasState,
    setCanvasState,
    layers,
    setLayers,
    selectedLayerId,
    setSelectedLayerId,
    zoom,
    setZoom,
    addLayer,
    deleteLayer,
    updateLayer,
    toggleLayerVisibility,
    toggleLayerLock,
    reorderLayers,
    moveLayerUp,
    moveLayerDown,

    // Crop
    cropperActive,
    setCropperActive,
    cropData,
    setCropData,
    cropRotation,
    setCropRotation,

    // Tools
    activeToolbar,
    setActiveToolbar,
    textToolData,
    setTextToolData,
    drawToolData,
    setDrawToolData,
    filterData,
    setFilterData,

    // UI & Notifications
    globalError,
    setGlobalError,
    clearError,
    notifications,
    addNotification,
    removeNotification,
    isProcessing,
    setIsProcessing,
    processingStatus,
    setProcessingStatus,
    processingMessage,
    setProcessingMessage,

    // History
    history,
    historyIndex,
    addToHistory,
    undo,
    redo,
    canUndo,
    canRedo,
    saveCanvasState,
    canvasUndo,
    canvasRedo,
    canCanvasUndo,
    canCanvasRedo,
    canvasHistoryRef,
    canvasHistoryIndexRef,

    // Methods
    resetEditor,
  };

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be inside AppProvider");
  return ctx;
};

