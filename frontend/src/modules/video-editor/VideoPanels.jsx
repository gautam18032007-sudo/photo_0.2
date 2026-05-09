import { useRef, useState } from "react";
import { useApp } from "../../context/AppContext";
import { uploadFile } from "../../services/uploadService";
import GlassPanel from "../ui/GlassPanel";
import { generateSubtitles, saveTimeline } from "../../services/advancedService";

export function VideoUploadPanel({ projectId = null }) {
  const inputRef = useRef(null);
  const { setCurrentFile, setUploadedFiles, setIsUploading, setUploadProgress, addNotification } = useApp();
  const [status, setStatus] = useState("");

  const handleUpload = async (file) => {
    if (!file) return;
    if (!file.type.startsWith("video/")) return setStatus("Please select a video file.");
    setIsUploading(true); setUploadProgress(0); setStatus(`Uploading ${file.name}...`);
    try {
      const data = await uploadFile(file, setUploadProgress, projectId);
      setCurrentFile(data); setUploadedFiles((prev) => [data, ...prev]);
      setStatus(`Video ready: ${data.original_name || data.filename}`);
      addNotification?.("Video uploaded", "success");
    } catch (err) {
      const msg = err.response?.data?.detail || err.friendlyMessage || "Video upload failed";
      setStatus(msg); addNotification?.(msg, "error");
    } finally { setIsUploading(false); }
  };

  return (
    <GlassPanel title="Video Upload">
      <div className="dropzone" onClick={() => inputRef.current?.click()} onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); handleUpload(e.dataTransfer.files?.[0]); }}>Drop MP4/MOV files here or browse</div>
      <input ref={inputRef} type="file" hidden accept="video/*" onChange={(e) => handleUpload(e.target.files?.[0])} />
      {status && <p className="muted">{status}</p>}
    </GlassPanel>
  );
}

export function VideoPreviewPlayer() {
  return (
    <GlassPanel title="Video Preview">
      <div className="preview-placeholder">16:9 Preview Player</div>
    </GlassPanel>
  );
}

export function TimelineEditorPanel({ projectId = null, timeline = null }) {
  const [status, setStatus] = useState("");
  const [zoom, setZoom] = useState(100);
  const [tracks, setTracks] = useState(() => timeline?.tracks?.length ? timeline.tracks : [
    { track_type: "video", layer_order: 0, start_time: 0, end_time: 20, effects: { label: "Video Track A" } },
    { track_type: "audio", layer_order: 1, start_time: 0, end_time: 20, effects: { label: "Audio Track B" } },
  ]);
  const activeProjectId = projectId || Number(new URLSearchParams(window.location.search).get("project"));

  const updateTrack = (index, key, value) => {
    setTracks((prev) => prev.map((track, i) => i === index ? { ...track, [key]: Number(value) } : track));
  };

  const splitTrack = () => {
    setTracks((prev) => [
      ...prev,
      { track_type: "video", layer_order: prev.length, start_time: 20, end_time: 35, effects: { label: `Clip ${prev.length + 1}` } },
    ]);
  };

  const saveDemoTimeline = async () => {
    if (!activeProjectId) return setStatus("Open editor with ?project=PROJECT_ID to save timeline.");
    try {
      await saveTimeline(activeProjectId, tracks, { saved_from: "TimelineEditorPanel", zoom });
      setStatus("Timeline saved to backend.");
    } catch (err) {
      setStatus(err.response?.data?.detail || err.friendlyMessage || "Timeline save failed");
    }
  };

  return (
    <GlassPanel title="Timeline Editor">
      <div className="control-row">
        <label>Zoom: {zoom}%</label>
        <input type="range" min="50" max="220" value={zoom} onChange={(e) => setZoom(Number(e.target.value))} />
      </div>
      {tracks.map((track, index) => (
        <div className="timeline-track" key={index} style={{ display: "grid", gridTemplateColumns: "90px 1fr 1fr", gap: 8, alignItems: "center" }}>
          <strong>{track.effects?.label || `${track.track_type} Track`}</strong>
          <label className="muted">Start <input type="number" value={track.start_time} onChange={(e) => updateTrack(index, "start_time", e.target.value)} /></label>
          <label className="muted">End <input type="number" value={track.end_time} onChange={(e) => updateTrack(index, "end_time", e.target.value)} /></label>
        </div>
      ))}
      <div className="timeline-ruler">00:00 - 04:20 • snapping on • keyframe-ready</div>
      <div className="tag-row">
        <button className="pill" onClick={splitTrack}>Split Clip</button>
        <button className="pill" onClick={() => setStatus("Marker added at playhead.")}>Add Marker</button>
        <button className="pill" onClick={() => setStatus("Magnetic snapping enabled.")}>Snap</button>
      </div>
      <button className="primary-btn" onClick={saveDemoTimeline}>Save Timeline</button>
      {status && <p className="muted">{status}</p>}
    </GlassPanel>
  );
}

export function TrimCutPanel() {
  return (
    <GlassPanel title="Trim / Cut">
      <div className="control-row">
        <label>Start</label>
        <input type="range" min="0" max="100" defaultValue="5" />
      </div>
      <div className="control-row">
        <label>End</label>
        <input type="range" min="0" max="100" defaultValue="82" />
      </div>
    </GlassPanel>
  );
}

export function SubtitlePanel({ fileId = null }) {
  const [text, setText] = useState("");
  const [language, setLanguage] = useState("auto");
  const [status, setStatus] = useState("");
  const [subtitlePath, setSubtitlePath] = useState("");
  const activeFileId = fileId || Number(new URLSearchParams(window.location.search).get("file"));

  const runGenerate = async () => {
    if (!activeFileId) return setStatus("Add ?file=FILE_ID in URL or select uploaded media to generate subtitles.");
    setStatus("Generating subtitles...");
    try {
      const res = await generateSubtitles(activeFileId, language, false);
      setSubtitlePath(res.data?.subtitle_path || "");
      setText("Auto subtitle generated. Open the SRT output from backend result.");
      setStatus(res.data?.message || "Subtitle generated.");
    } catch (err) {
      setStatus(err.response?.data?.detail || err.friendlyMessage || "Subtitle generation failed");
    }
  };

  return (
    <GlassPanel title="Subtitles">
      <div className="control-row">
        <label>Language</label>
        <select value={language} onChange={(e) => setLanguage(e.target.value)}>
          <option value="auto">Auto Detect</option>
          <option value="en">English</option>
          <option value="hi">Hindi</option>
        </select>
      </div>
      <textarea rows={4} value={text} onChange={(e) => setText(e.target.value)} placeholder="Type subtitle cue or generate using Whisper-ready API..." />
      <button className="primary-btn" onClick={runGenerate}>Generate Subtitles</button>
      {subtitlePath && <p className="muted-text">Output: {subtitlePath}</p>}
      {status && <p className="muted-text">{status}</p>}
    </GlassPanel>
  );
}

export function TransitionsPanel() {
  return (
    <GlassPanel title="Transitions">
      <div className="tag-row">
        <button className="pill">Fade</button>
        <button className="pill">Slide</button>
        <button className="pill">Zoom</button>
        <button className="pill">Cross Dissolve</button>
      </div>
    </GlassPanel>
  );
}
