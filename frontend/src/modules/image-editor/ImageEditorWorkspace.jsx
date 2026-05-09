import { useRef, useState } from "react";
import { ImagePlus } from "lucide-react";
import { useApp } from "../../context/AppContext";
import useUpload from "../../hooks/useUpload";
import EditorCanvas from "../../components/editor/EditorCanvas";
import FiltersPanel from "../../components/editor/FiltersPanel";
import LayersPanel from "../../components/editor/LayersPanel";
import GlassPanel from "../ui/GlassPanel";

export default function ImageEditorWorkspace() {
  const { upload } = useUpload();
  const canvasRef = useRef(null);
  const { addNotification, setCurrentFile, setOriginalImage, croppedImage } = useApp();
  const [previewUrl, setPreviewUrl] = useState("");

  const onUpload = async (file) => {
    if (!file) return;
    const response = await upload(file);
    const url = response?.url || URL.createObjectURL(file);
    setPreviewUrl(url);
    setCurrentFile(file);
    setOriginalImage(url);
    addNotification("Media loaded in image workspace", "success");
  };

  return (
    <div className="image-editor-layout">
      <GlassPanel title="Image Canvas" className="canvas-panel">
        {!previewUrl ? (
          <label className="dropzone compact">
            <ImagePlus size={22} />
            <span>Upload image for editing</span>
            <input
              type="file"
              accept="image/*"
              hidden
              onChange={(event) => onUpload(event.target.files?.[0])}
            />
          </label>
        ) : (
          <EditorCanvas ref={canvasRef} imageUrl={croppedImage || previewUrl} />
        )}
      </GlassPanel>

      <div className="image-side-stack">
        <FiltersPanel
          onApplyFilter={() => addNotification("Filter preset applied", "info")}
          onPreviewFilter={() => {}}
          onResetFilters={() => addNotification("Filters reset", "info")}
        />
        <LayersPanel />
      </div>
    </div>
  );
}
