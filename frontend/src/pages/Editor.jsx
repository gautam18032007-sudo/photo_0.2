import "../styles/editor.css";
import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useSearchParams } from "react-router-dom";
import {
  Bot,
  Clapperboard,
  Cog,
  FileOutput,
  House,
  Image,
  Library,
  LayoutTemplate,
  Waves,
} from "lucide-react";
import { useTheme } from "../context/ThemeContext";
import { useApp } from "../context/AppContext";
import { WorkspaceSidebar, WorkspaceTopbar } from "../modules/layout/WorkspaceChrome";
import ImageEditorWorkspace from "../modules/image-editor/ImageEditorWorkspace";
import UploadPanel from "../modules/image-editor/UploadPanel";
import CropPanel from "../modules/image-editor/CropPanel";
import CanvasEditorPanel from "../modules/image-editor/CanvasEditorPanel";
import ToolbarPanel from "../modules/image-editor/ToolbarPanel";
import FiltersPanel2026 from "../modules/image-editor/FiltersPanel2026";
import LayersPanel2026 from "../modules/image-editor/LayersPanel2026";
import TextToolPanel from "../modules/image-editor/TextToolPanel";
import DrawToolPanel from "../modules/image-editor/DrawToolPanel";
import ImageExportPanel2026 from "../modules/image-editor/ImageExportPanel2026";
import {
  SubtitlePanel,
  TimelineEditorPanel,
  TransitionsPanel,
  TrimCutPanel,
  VideoPreviewPlayer,
  VideoUploadPanel,
} from "../modules/video-editor/VideoPanels";
import {
  AudioControlsPanel,
  AudioTimelinePanel,
  EffectsPanel,
  WaveformPanel,
} from "../modules/audio-editor/AudioPanels";
import VideoEffectsPanel from "../modules/video-editor/EffectsPanel";
import VideoExportPanel from "../modules/video-editor/VideoExportPanel";
import AudioUploadPanel from "../modules/audio-editor/AudioUploadPanel";
import TrimControlsPanel from "../modules/audio-editor/TrimControlsPanel";
import VolumeControlsPanel from "../modules/audio-editor/VolumeControlsPanel";
import VoiceToolsPanel from "../modules/audio-editor/VoiceToolsPanel";
import AudioExportPanel from "../modules/audio-editor/AudioExportPanel";
import AIAssistantPanel from "../modules/ai-assistant/AIAssistantPanel";
import AISuggestionsPanel from "../modules/ai-assistant/AISuggestionsPanel";
import CommandHistoryPanel from "../modules/ai-assistant/CommandHistoryPanel";
import QuickActionsPanel from "../modules/ai-assistant/QuickActionsPanel";
import FloatingAssistantPanel from "../modules/ai-assistant/FloatingAssistantPanel";
import MediaLibraryPanel from "../modules/common/MediaLibraryPanel";
import NotificationsPanel from "../modules/common/NotificationsPanel";
import DraggableWindow from "../modules/ui/DraggableWindow";
import TemplatePanel from "../modules/templates/TemplatePanel";
import ExportPanel2026 from "../modules/exports/ExportPanel2026";
import SettingsPanel from "../modules/settings/SettingsPanel";
import SubtitleGeneratorPanel from "../modules/video-editor/SubtitleGeneratorPanel";
import ProjectSwitcher from "../components/ProjectSwitcher";
import AICommandBar from "../components/AICommandBar";
import UploadProgress from "../components/UploadProgress";
import AdvancedStudioInterface from "../components/AdvancedStudioInterface";
import MultiWorkspaceSwitcher from "../modules/workspace/MultiWorkspaceSwitcher";
import { getProject } from "../services/editorService";
import { getTimeline } from "../services/advancedService";

const navItems = [
  { id: "dashboard", label: "Dashboard", icon: House },
  { id: "image", label: "Image Editor", icon: Image },
  { id: "video", label: "Video Editor", icon: Clapperboard },
  { id: "audio", label: "Audio Editor", icon: Waves },
  { id: "assistant", label: "AI Assistant", icon: Bot },
  { id: "templates", label: "Templates", icon: LayoutTemplate },
  { id: "exports", label: "Exports", icon: FileOutput },
  { id: "settings", label: "Settings", icon: Cog },
];

export default function Editor() {
  const { toggleTheme } = useTheme();
  const { currentFile, isUploading, uploadProgress, setIsUploading, addNotification, token } = useApp();
  const [searchParams] = useSearchParams();
  const [activeModule, setActiveModule] = useState("image");
  const [floating, setFloating] = useState({
    timeline: true,
    media: true,
    notifications: true,
    assistant: true,
  });
  const [activeWorkspace, setActiveWorkspace] = useState("Image Studio");
  const projectId = searchParams.get("project");
  const [currentProject, setCurrentProject] = useState(null);
  const [timeline, setTimeline] = useState(null);
  const [collabStatus, setCollabStatus] = useState("offline");
  const selectedFileId = currentFile?.id || Number(searchParams.get("file")) || null;
  const selectedFileUrl = currentFile?.file_path || currentFile?.url || null;

  useEffect(() => {
    if (!projectId) return;
    getProject(projectId)
      .then((res) => setCurrentProject(res.data?.project || res.data))
      .catch(() => setCurrentProject({ id: projectId, name: `Project ${projectId}` }));
    getTimeline(projectId)
      .then((res) => setTimeline(res.data))
      .catch(() => setTimeline(null));
  }, [projectId]);

  useEffect(() => {
    if (!projectId) return undefined;
    let socket;
    try {
      const apiUrl = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000/api";
      const wsBase = apiUrl.replace(/^http/, "ws").replace(/\/api\/?$/, "");
      socket = new WebSocket(`${wsBase}/api/collaboration/${projectId}/ws?token=${encodeURIComponent(token || "")}`);
      socket.onopen = () => { setCollabStatus("connected"); socket.send(JSON.stringify({ type: "user_joined", user_id: "me", data: { projectId } })); };
      socket.onmessage = (event) => {
        try {
          const msg = JSON.parse(event.data);
          if (msg.type === "edit") addNotification?.("Collaboration update received", "info", 2000);
        } catch { /* ignore malformed packets */ }
      };
      socket.onerror = () => setCollabStatus("error");
      socket.onclose = () => setCollabStatus("offline");
    } catch { setCollabStatus("error"); }
    return () => socket?.close();
  }, [projectId, token, addNotification]);

  const title = useMemo(() => {
    return navItems.find((item) => item.id === activeModule)?.label ?? "Workspace";
  }, [activeModule]);

  const closeWindow = (key) => {
    setFloating((prev) => ({ ...prev, [key]: false }));
  };

  return (
    <div className="workspace-page">
      <WorkspaceSidebar items={navItems} active={activeModule} onSelect={setActiveModule} />

      <main className="workspace-main">
        <WorkspaceTopbar title={currentProject?.name || currentProject?.project_name ? `${title} • ${currentProject.name || currentProject.project_name}` : title} onToggleTheme={toggleTheme} />
        {projectId && <p className="muted" style={{ padding: "0 20px", margin: 0 }}>Collaboration: {collabStatus} {selectedFileId ? `• Selected file #${selectedFileId}` : "• No media selected"}</p>}
        <div style={{ display: "flex", justifyContent: "flex-end", padding: "8px 20px" }}><ProjectSwitcher currentProject={currentProject} /></div>

        <motion.section
          key={activeModule}
          className="workspace-content"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <MultiWorkspaceSwitcher active={activeWorkspace} onChange={setActiveWorkspace} />
          {["image", "video", "audio"].includes(activeModule) && (
            <AdvancedStudioInterface
              mode={activeModule}
              projectName={currentProject?.name || currentProject?.project_name || "Creator Studio Project"}
              selectedFileUrl={selectedFileUrl}
            />
          )}
          {activeModule === "image" && <ImageEditorWorkspace />}
          {activeModule === "image" && (
            <div className="module-grid">
              <UploadPanel projectId={projectId} />
              <CropPanel />
              <CanvasEditorPanel />
              <ToolbarPanel />
              <FiltersPanel2026 />
              <LayersPanel2026 />
              <TextToolPanel />
              <DrawToolPanel />
              <ImageExportPanel2026 />
            </div>
          )}
          {activeModule === "video" && (
            <div className="module-grid">
              <VideoUploadPanel projectId={projectId} />
              <VideoPreviewPlayer />
              <TrimCutPanel />
              <SubtitlePanel />
              <SubtitleGeneratorPanel fileId={selectedFileId} />
              <TransitionsPanel />
              <VideoEffectsPanel />
              <VideoExportPanel projectId={projectId} />
            </div>
          )}
          {activeModule === "audio" && (
            <div className="module-grid">
              <AudioUploadPanel projectId={projectId} />
              <WaveformPanel />
              <AudioTimelinePanel />
              <AudioControlsPanel />
              <EffectsPanel />
              <TrimControlsPanel />
              <VolumeControlsPanel />
              <VoiceToolsPanel uploadedFileUrl={selectedFileUrl} />
              <AudioExportPanel projectId={projectId} />
            </div>
          )}
          {activeModule === "assistant" && (
            <div className="module-grid">
              <AIAssistantPanel projectId={projectId} />
              <AISuggestionsPanel activeModule={currentFile?.file_type || "video"} />
              <CommandHistoryPanel projectId={projectId} />
              <QuickActionsPanel projectId={projectId} />
            </div>
          )}
          {activeModule === "templates" && <TemplatePanel projectId={projectId} />}
          {activeModule === "exports" && <ExportPanel2026 projectId={projectId} fileId={selectedFileId} />}
          {activeModule === "settings" && <SettingsPanel />}
          {activeModule === "dashboard" && (
            <div className="module-grid">
              <MediaLibraryPanel onSelectFile={(file) => addNotification?.(`Selected ${file.original_name || file.filename}`, "info")} />
              <NotificationsPanel />
            </div>
          )}
        </motion.section>
      </main>

      <AnimatePresence>
        {floating.timeline && (
          <DraggableWindow
            title="Floating Timeline"
            initialPosition={{ x: 420, y: 510 }}
            onClose={() => closeWindow("timeline")}
          >
            <TimelineEditorPanel projectId={projectId} timeline={timeline} />
          </DraggableWindow>
        )}
        {floating.media && (
          <DraggableWindow
            title="Media Library"
            initialPosition={{ x: 980, y: 138 }}
            onClose={() => closeWindow("media")}
          >
            <MediaLibraryPanel onSelectFile={(file) => addNotification?.(`Selected ${file.original_name || file.filename}`, "info")} />
          </DraggableWindow>
        )}
        {floating.notifications && (
          <DraggableWindow
            title="Notifications"
            initialPosition={{ x: 980, y: 420 }}
            onClose={() => closeWindow("notifications")}
          >
            <NotificationsPanel />
          </DraggableWindow>
        )}
      </AnimatePresence>
      <FloatingAssistantPanel
        open={floating.assistant && activeModule !== "assistant"}
        onClose={() => closeWindow("assistant")}
      />

      <AICommandBar projectId={projectId} />
      <UploadProgress uploading={isUploading} progress={uploadProgress} fileName={currentFile?.original_name || "Uploading media"} onCancel={() => setIsUploading(false)} />

      <button
        className="floating-open-btn"
        onClick={() =>
          setFloating({
            timeline: true,
            media: true,
            notifications: true,
            assistant: true,
          })
        }
      >
        <Library size={16} /> Open Floating Panels
      </button>
    </div>
  );
}
