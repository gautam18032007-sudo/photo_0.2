import { useState } from "react";
import GlassPanel from "../ui/GlassPanel";
import API from "../../services/api";

export default function VoiceToolsPanel({ uploadedFileUrl = null }) {
  const [activeEffect, setActiveEffect] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState("");

  const runVoiceClone = async () => {
    if (!uploadedFileUrl) {
      alert("Upload audio first");
      return;
    }
    setActiveEffect("Voice Clone");
    setLoading(true);
    try {
      const res = await API.post("/voice/voice-clone", { speaker_wav: uploadedFileUrl, permission: true });
      setResult(res.data?.message || "Voice clone job accepted.");
    } catch (error) {
      setResult(error.response?.data?.detail || error.friendlyMessage || "Voice clone failed.");
    } finally {
      setLoading(false);
    }
  };

  const runAudioEnhance = async (effect) => {
    setActiveEffect(effect);
    setLoading(true);
    try {
      if (!uploadedFileUrl) {
        setResult("Upload audio first");
        return;
      }
      const res = await API.post("/voice/audio-effect", { file_path: uploadedFileUrl, effect });
      setResult(res.data?.message || `${effect} queued.`);
    } catch (error) {
      setResult(error.response?.data?.detail || error.friendlyMessage || `${effect} failed.`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <GlassPanel title="Voice Tools">
      <div className="tag-row">
        <button className="pill" disabled={loading && activeEffect === "Noise Clean"} onClick={() => runAudioEnhance("Noise Clean")}>{loading && activeEffect === "Noise Clean" ? "Working..." : "Noise Clean"}</button>
        <button className="pill" disabled={loading && activeEffect === "De-esser"} onClick={() => runAudioEnhance("De-esser")}>{loading && activeEffect === "De-esser" ? "Working..." : "De-esser"}</button>
        <button className="pill" disabled={loading && activeEffect === "Voice Clone"} onClick={runVoiceClone}>{loading && activeEffect === "Voice Clone" ? "Working..." : "Voice Clone"}</button>
      </div>
      {result && <p className="muted">{result}</p>}
    </GlassPanel>
  );
}
