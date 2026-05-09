import GlassPanel from "../ui/GlassPanel";

const suggestionMap = {
  image: [
    { label: "Remove Background", cmd: "Remove background from image" },
    { label: "Auto Enhance", cmd: "Enhance image quality" },
    { label: "Smart Crop", cmd: "Smart crop image" },
  ],
  video: [
    { label: "Auto Subtitles", cmd: "Generate captions for media" },
    { label: "Color Grade", cmd: "Add cinematic color grade" },
    { label: "Cut Highlights", cmd: "Cut highlight reel from video" },
  ],
  audio: [
    { label: "Noise Reduction", cmd: "Remove background noise" },
    { label: "Voice Enhance", cmd: "Enhance voice clarity" },
    { label: "Trim Silence", cmd: "Trim silent audio parts" },
  ],
  assistant: [
    { label: "Plan Full Edit", cmd: "Create editing plan" },
    { label: "Generate Assets", cmd: "Generate assets" },
    { label: "Optimize Export", cmd: "Optimize export settings" },
  ],
};

export default function AISuggestionsPanel({ activeModule = "video" }) {
  const suggestions = suggestionMap[activeModule] || suggestionMap.video;
  return (
    <GlassPanel title="AI Suggestions">
      <div className="list">
        {suggestions.map((s) => (
          <div key={s.label} className="list-item"><strong>{s.label}</strong><span>{activeModule}</span></div>
        ))}
      </div>
    </GlassPanel>
  );
}
