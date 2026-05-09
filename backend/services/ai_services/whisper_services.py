"""Whisper transcription service with local/OpenAI/fallback support."""
import os
from pathlib import Path
from typing import Dict, List

try:
    import whisper  # type: ignore
    HAS_WHISPER = True
except Exception:
    whisper = None
    HAS_WHISPER = False
try:
    from openai import OpenAI  # type: ignore
except Exception:
    OpenAI = None


def _fmt(seconds: float) -> str:
    ms = int((seconds - int(seconds)) * 1000)
    s = int(seconds) % 60
    m = (int(seconds) // 60) % 60
    h = int(seconds) // 3600
    return f"{h:02}:{m:02}:{s:02},{ms:03}"


def generate_srt(segments: List[dict]) -> str:
    lines = []
    for i, seg in enumerate(segments or [], 1):
        lines.append(str(i)); lines.append(f"{_fmt(float(seg.get('start',0)))} --> {_fmt(float(seg.get('end',0)))}"); lines.append(str(seg.get('text','')).strip()); lines.append("")
    return "\n".join(lines) or "1\n00:00:00,000 --> 00:00:03,000\nNo speech detected.\n"


def transcribe_audio(audio_path: str, language: str = "auto") -> dict:
    try:
        if HAS_WHISPER:
            model = whisper.load_model("base")
            result = model.transcribe(audio_path, language=None if language == "auto" else language)
            return {"text": result.get("text", ""), "segments": result.get("segments", []), "language": result.get("language", language)}
        if OpenAI and os.getenv("OPENAI_API_KEY"):
            client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))
            with open(audio_path, "rb") as f:
                tr = client.audio.transcriptions.create(model="whisper-1", file=f)
            return {"text": getattr(tr, "text", ""), "segments": [], "language": language}
        return {"text": "Whisper not configured. Install openai-whisper or set OPENAI_API_KEY", "segments": [], "language": "unknown"}
    except Exception as exc:
        return {"text": f"Transcription failed: {exc}", "segments": [], "language": "unknown"}


def transcribe_to_srt(media_path: str, output_path: str, language: str = "auto") -> Dict[str, str]:
    out = Path(output_path); out.parent.mkdir(parents=True, exist_ok=True)
    result = transcribe_audio(media_path, language)
    segments = result.get("segments") or []
    if not segments:
        segments = [{"start": 0, "end": 3, "text": result.get("text", "Whisper not configured.")}]
    out.write_text(generate_srt(segments), encoding="utf-8")
    return {"status": "completed", "language": result.get("language", language), "subtitle_file": str(out), "text": result.get("text", "")}
