import { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  Bot, Captions, Clapperboard, Crop, Download, Film, Image as ImageIcon, Layers,
  Mic2, Music2, Palette, Play, Plus, Scissors, SlidersHorizontal, Sparkles,
  SplitSquareHorizontal, Type, Wand2, Waves, Zap, RotateCcw, Save, Trash2
} from "lucide-react";
import { uploadFile } from "../services/uploadService";
import { useApp } from "../context/AppContext";

const demoCards = [
  { title: "Cinematic Intro", tag: "video", icon: Film },
  { title: "Voice Track", tag: "audio", icon: Music2 },
  { title: "Thumbnail Pack", tag: "image", icon: ImageIcon },
  { title: "AI B-roll", tag: "ai", icon: Sparkles },
];

const templates = ["Reels 9:16", "YouTube 16:9", "Podcast", "Product Ad", "Travel Vlog", "Color Grade"];

const toolMap = {
  image: [
    { label: "Crop", icon: Crop }, { label: "Text", icon: Type }, { label: "Layers", icon: Layers },
    { label: "Filters", icon: Palette }, { label: "BG Remove", icon: Wand2 }, { label: "AI Enhance", icon: Sparkles },
  ],
  video: [
    { label: "Split", icon: Scissors }, { label: "Transitions", icon: SplitSquareHorizontal }, { label: "Captions", icon: Captions },
    { label: "Effects", icon: Sparkles }, { label: "Speed", icon: Zap }, { label: "Color", icon: Palette },
  ],
  audio: [
    { label: "Trim", icon: Scissors }, { label: "Noise Remove", icon: Wand2 }, { label: "Voice Change", icon: Mic2 },
    { label: "Normalize", icon: SlidersHorizontal }, { label: "Fade", icon: Waves }, { label: "Export MP3", icon: Download },
  ],
};

const initialTracks = [
  { id: 1, name: "V3 Overlay / Text", type: "video", clips: [{ w: 8, l: 4 }, { w: 16, l: 27 }, { w: 10, l: 50 }, { w: 18, l: 74 }] },
  { id: 2, name: "V2 Effects", type: "effect", clips: [{ w: 18, l: 0 }, { w: 9, l: 23 }, { w: 26, l: 41 }, { w: 12, l: 76 }] },
  { id: 3, name: "V1 Main Video", type: "video", clips: [{ w: 22, l: 2 }, { w: 18, l: 28 }, { w: 16, l: 51 }, { w: 30, l: 72 }] },
  { id: 4, name: "A1 Voice / Music", type: "audio", clips: [{ w: 32, l: 0 }, { w: 24, l: 38 }, { w: 28, l: 70 }] },
  { id: 5, name: "A2 SFX / Beat", type: "audio", clips: [{ w: 14, l: 6 }, { w: 12, l: 30 }, { w: 18, l: 58 }, { w: 16, l: 80 }] },
];

const waveBars = Array.from({ length: 88 }, (_, i) => 18 + Math.abs(Math.sin(i * 0.58)) * 42 + (i % 9) * 2);

function MiniWaveform({ dense = false }) {
  return <div className={dense ? "studio-mini-wave dense" : "studio-mini-wave"}>{waveBars.map((height, i) => <span key={i} style={{ height: `${dense ? height * 0.45 : height}px` }} />)}</div>;
}

function TimelineClip({ type, width, left, index, onClick }) {
  return (
    <button className={`studio-clip ${type}`} style={{ width: `${width}%`, left: `${left}%` }} onClick={onClick} type="button">
      {type === "audio" ? <MiniWaveform dense /> : <><span /><span /><span /></>}
      <small>{type === "audio" ? "wave" : `clip ${index + 1}`}</small>
    </button>
  );
}

export default function AdvancedStudioInterface({ mode = "video", projectName = "Untitled Project", selectedFileUrl }) {
  const inputRef = useRef(null);
  const videoRef = useRef(null);
  const { currentFile, setCurrentFile, setUploadedFiles, setIsUploading, setUploadProgress, addNotification } = useApp();
  const [activeTool, setActiveTool] = useState(mode === "video" ? "Split" : mode === "audio" ? "Trim" : "AI Enhance");
  const [localUrl, setLocalUrl] = useState("");
  const [mediaName, setMediaName] = useState("");
  const [status, setStatus] = useState("Ready");
  const [tracks, setTracks] = useState(initialTracks);
  const [textOverlay, setTextOverlay] = useState("");
  const [fitMode, setFitMode] = useState("Fit");
  const [adjust, setAdjust] = useState({ opacity: 92, brightness: 100, contrast: 100, saturation: 100, volume: 80, rotate: 0 });
  const [effects, setEffects] = useState([]);

  useEffect(() => {
    setLocalUrl(selectedFileUrl || currentFile?.url || currentFile?.file_path || "");
    setMediaName(currentFile?.original_name || currentFile?.filename || "");
  }, [selectedFileUrl, currentFile]);

  const tools = toolMap[mode] || toolMap.video;
  const title = useMemo(() => mode === "audio" ? "Wave Audio Studio" : mode === "image" ? "Canva Image Studio" : "CapCut / VN Video Studio", [mode]);
  const accept = mode === "image" ? "image/*" : mode === "audio" ? "audio/*" : "video/*,image/*,audio/*";

  const cssFilter = `brightness(${adjust.brightness}%) contrast(${adjust.contrast}%) saturate(${adjust.saturation}%) opacity(${adjust.opacity}%)`;

  const handleImport = async (file) => {
    if (!file) return;
    const previewUrl = URL.createObjectURL(file);
    setLocalUrl(previewUrl);
    setMediaName(file.name);
    setStatus(`Local preview ready: ${file.name}`);
    setTracks((prev) => prev.map((track) => track.id === 3 || track.id === 4 ? { ...track, clips: [{ w: 38, l: 4 }, ...track.clips.slice(1)] } : track));
    setIsUploading(true);
    setUploadProgress(0);
    try {
      const data = await uploadFile(file, setUploadProgress);
      setCurrentFile(data);
      setUploadedFiles((prev) => [data, ...prev]);
      setStatus(`Uploaded and loaded: ${data.original_name || data.filename}`);
      addNotification?.("Media upload ho gaya", "success");
    } catch (err) {
      const msg = err.response?.data?.detail || err.friendlyMessage || "Backend upload nahi hua, par local preview/editing active hai.";
      setStatus(msg);
      addNotification?.(msg, "error");
    } finally {
      setIsUploading(false);
    }
  };

  const runTool = (label) => {
    setActiveTool(label);
    if (label === "Text") { setTextOverlay((prev) => prev || "Your Text Here"); setStatus("Text layer added. Inspector se edit karo."); }
    else if (label === "Crop") { setFitMode("Crop"); setStatus("Crop/Fill preview mode applied."); }
    else if (label === "Filters" || label === "Color") { setAdjust((a) => ({ ...a, brightness: 112, contrast: 112, saturation: 118 })); setStatus("Color filter applied."); }
    else if (label === "AI Enhance") { setAdjust((a) => ({ ...a, brightness: 108, contrast: 116, saturation: 115 })); setEffects((e) => [...e, "AI Enhance"]); setStatus("AI Enhance preview applied."); }
    else if (label === "BG Remove") { setEffects((e) => [...e, "BG Remove"]); setStatus("Background remove button connected. Real AI API add karne par backend se process hoga."); }
    else if (label === "Split") splitClip();
    else if (label === "Captions") { setTextOverlay("Auto Caption Text"); setStatus("Caption layer added on preview."); }
    else if (label === "Transitions") { setEffects((e) => [...e, "Cross Dissolve"]); setStatus("Transition added on timeline."); }
    else if (label === "Speed") { setStatus("Speed control selected. Timeline clip speed can be changed from backend later."); }
    else if (label === "Trim") { setTracks((prev) => prev.map((t) => t.type === "audio" ? { ...t, clips: t.clips.map((c, i) => i === 0 ? { ...c, w: Math.max(12, c.w - 8) } : c) } : t)); setStatus("Audio trim applied on timeline preview."); }
    else if (label === "Noise Remove") { setEffects((e) => [...e, "Noise Remove"]); setStatus("Noise remove effect added."); }
    else if (label === "Voice Change") { setEffects((e) => [...e, "Voice Change"]); setStatus("Voice changer effect selected."); }
    else if (label === "Normalize") { setAdjust((a) => ({ ...a, volume: 92 })); setStatus("Audio normalized preview."); }
    else if (label === "Fade") { setEffects((e) => [...e, "Fade In/Out"]); setStatus("Fade added."); }
    else if (label === "Export MP3") exportProject();
  };

  const splitClip = () => {
    setTracks((prev) => prev.map((track) => track.id === 3 ? { ...track, clips: [{ w: 18, l: 2 }, { w: 18, l: 22 }, ...track.clips.slice(1)] } : track));
    setStatus("Clip split at playhead.");
  };

  const resetEdits = () => {
    setAdjust({ opacity: 92, brightness: 100, contrast: 100, saturation: 100, volume: 80, rotate: 0 });
    setTextOverlay("");
    setEffects([]);
    setTracks(initialTracks);
    setStatus("Edits reset.");
  };

  const exportProject = () => {
    const data = { projectName, mode, mediaName, activeTool, adjustments: adjust, effects, textOverlay, exportedAt: new Date().toISOString() };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${projectName.replace(/\W+/g, "_") || "creator_studio"}_edit.json`;
    a.click();
    URL.revokeObjectURL(url);
    setStatus("Export preset downloaded. Backend render API se final MP4/MP3/Image render hoga.");
  };

  const togglePlay = () => {
    const video = videoRef.current;
    if (video) {
      if (video.paused) video.play(); else video.pause();
      return;
    }
    setStatus("Preview playhead started.");
  };

  return (
    <motion.div className="advanced-studio-shell" initial={{ opacity: 0, scale: 0.985 }} animate={{ opacity: 1, scale: 1 }}>
      <input ref={inputRef} type="file" hidden accept={accept} onChange={(e) => handleImport(e.target.files?.[0])} />
      <div className="studio-command-strip">
        <div className="studio-tabs">
          {["Home", "Edit", "Effects", "Levels", "AI Tools", "Export"].map((item) => <button key={item} onClick={() => item === "Export" ? exportProject() : setStatus(`${item} tab active`)}>{item}</button>)}
        </div>
        <div className="studio-actions">
          <button onClick={() => runTool("AI Enhance")}><Bot size={15} /> AI Edit</button>
          <button onClick={resetEdits}><RotateCcw size={15} /> Reset</button>
          <button onClick={exportProject}><Download size={15} /> Export</button>
        </div>
      </div>

      <div className="studio-editor-grid">
        <aside className="studio-left-rail">
          <div className="studio-panel-title"><Layers size={15} /> Project Media</div>
          <button className="studio-import" onClick={() => inputRef.current?.click()}><Plus size={16} /> Import media</button>
          {mediaName && <div className="studio-media-card active"><Film size={18} /><div><strong>{mediaName}</strong><span>loaded media</span></div></div>}
          <div className="studio-media-list">
            {demoCards.map((item) => { const Icon = item.icon; return <button className="studio-media-card" key={item.title} onClick={() => setStatus(`${item.title} selected`)}><Icon size={18} /><div><strong>{item.title}</strong><span>{item.tag}</span></div></button>; })}
          </div>
          <div className="studio-panel-title"><Sparkles size={15} /> Templates</div>
          <div className="studio-template-grid">
            {templates.map((item) => <button key={item} onClick={() => setStatus(`${item} template selected`)}>{item}</button>)}
          </div>
          <p className="studio-status">{status}</p>
        </aside>

        <section className="studio-center-stage">
          <div className="studio-preview-toolbar">
            <div><strong>{title}</strong><span>{projectName}</span></div>
            <div className="studio-view-buttons"><button onClick={() => setFitMode("Fit")}>Fit</button><button onClick={() => setFitMode("100%")}>100%</button><button onClick={() => setFitMode("Grid")}>Grid</button></div>
          </div>
          <div className={`studio-preview-canvas ${mode} ${fitMode === "100%" ? "zoom100" : fitMode.toLowerCase()}`} onDrop={(e) => { e.preventDefault(); handleImport(e.dataTransfer.files?.[0]); }} onDragOver={(e) => e.preventDefault()}>
            {localUrl && mode !== "audio" ? (
              mode === "video" || currentFile?.file_type === "video" ? <video ref={videoRef} src={localUrl} controls style={{ filter: cssFilter, transform: `rotate(${adjust.rotate}deg)` }} /> : <img src={localUrl} alt="Selected media preview" style={{ filter: cssFilter, transform: `rotate(${adjust.rotate}deg)` }} />
            ) : mode === "audio" ? (
              <div className="studio-audio-preview"><Waves size={54} /><MiniWaveform /><p>{mediaName || "Multi-track waveform editor with trim, effects and voice tools"}</p>{localUrl && <audio src={localUrl} controls />}</div>
            ) : (
              <div className="studio-design-frame"><ImageIcon size={54} /><h3>Drag media, text, shapes and AI assets here</h3><p>Canva-style canvas with layers and smart guides</p></div>
            )}
            {textOverlay && <div className="studio-text-overlay" contentEditable suppressContentEditableWarning onInput={(e) => setTextOverlay(e.currentTarget.textContent)}>{textOverlay}</div>}
            {effects.length > 0 && <div className="studio-effect-badges">{effects.slice(-3).map((e, i) => <span key={`${e}-${i}`}>{e}</span>)}</div>}
            <button className="studio-play" onClick={togglePlay}><Play size={24} fill="currentColor" /></button>
          </div>
        </section>

        <aside className="studio-right-inspector">
          <div className="studio-panel-title"><SlidersHorizontal size={15} /> Inspector</div>
          <div className="studio-tool-grid">
            {tools.map((item) => { const Icon = item.icon; return <button key={item.label} className={activeTool === item.label ? "active" : ""} onClick={() => runTool(item.label)}><Icon size={16} />{item.label}</button>; })}
          </div>
          <div className="studio-adjust-box">
            {[["opacity", "Opacity"], ["brightness", "Brightness"], ["contrast", "Contrast"], ["saturation", "Saturation"], ["volume", "Volume"], ["rotate", "Rotate"]].map(([key, label]) => (
              <label key={key}>{label}: {adjust[key]}{key === "rotate" ? "°" : "%"}<input type="range" min={key === "rotate" ? -45 : 0} max={key === "rotate" ? 45 : 200} value={adjust[key]} onChange={(e) => setAdjust((a) => ({ ...a, [key]: Number(e.target.value) }))} /></label>
            ))}
          </div>
          {textOverlay && <label className="studio-text-input">Text layer<input value={textOverlay} onChange={(e) => setTextOverlay(e.target.value)} /></label>}
          <div className="studio-ai-box"><Wand2 size={16} /><p>Prompt tools connected: import, preview, filters, captions, split, timeline mock edit, local export preset.</p></div>
          <div className="studio-mini-actions"><button onClick={() => setTextOverlay("")}><Trash2 size={14} /> Clear Text</button><button onClick={() => setStatus("Project saved locally in UI state.")}><Save size={14} /> Save</button></div>
        </aside>
      </div>

      <div className="studio-timeline-pro">
        <div className="studio-ruler">{["00:00", "00:05", "00:10", "00:15", "00:20", "00:25", "00:30", "00:35"].map((t) => <span key={t}>{t}</span>)}</div>
        <div className="studio-playhead" />
        {tracks.map((track) => (
          <div className="studio-track-row" key={track.id}>
            <button className="studio-track-label" onClick={() => setStatus(`${track.name} selected`)}>{track.name}</button>
            <div className="studio-track-lane">{track.clips.map((clip, index) => <TimelineClip key={`${track.name}-${index}`} type={track.type === "audio" ? "audio" : track.type} width={clip.w} left={clip.l} index={index} onClick={() => setStatus(`${track.name} clip ${index + 1} selected`)} />)}</div>
          </div>
        ))}
      </div>
    </motion.div>
  );
}
