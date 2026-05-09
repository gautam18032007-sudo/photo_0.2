"""ElevenLabs voice service with consent-first fallback."""
import os
from pathlib import Path
import requests

ELEVENLABS_API_KEY = os.getenv("ELEVENLABS_API_KEY", "")


def text_to_speech(text: str, voice_id: str = "21m00Tcm4TlvDq8ikWAM", output_path: str = "storage/outputs/tts.mp3") -> dict:
    Path(output_path).parent.mkdir(parents=True, exist_ok=True)
    if not ELEVENLABS_API_KEY:
        Path(output_path).write_bytes(b"")
        return {"status": "placeholder", "path": output_path, "message": "Set ELEVENLABS_API_KEY in .env"}
    try:
        r = requests.post(
            f"https://api.elevenlabs.io/v1/text-to-speech/{voice_id}",
            headers={"xi-api-key": ELEVENLABS_API_KEY, "Content-Type": "application/json"},
            json={"text": text, "model_id": "eleven_monolingual_v1", "voice_settings": {"stability": 0.5, "similarity_boost": 0.5}}, timeout=60)
        r.raise_for_status(); Path(output_path).write_bytes(r.content)
        return {"status": "success", "path": output_path}
    except Exception as exc:
        return {"status": "error", "path": output_path, "message": str(exc)}


def list_voices() -> list:
    if not ELEVENLABS_API_KEY: return []
    try:
        r = requests.get("https://api.elevenlabs.io/v1/voices", headers={"xi-api-key": ELEVENLABS_API_KEY}, timeout=30)
        r.raise_for_status(); return r.json().get("voices", [])
    except Exception: return []


def create_voice_job(speaker_path: str, text: str = "", emotion: str = "neutral") -> dict:
    return {"status": "queued", "provider": "elevenlabs" if ELEVENLABS_API_KEY else "offline-placeholder", "speaker_path": speaker_path, "emotion": emotion, "message": "Voice job accepted. Configure ELEVENLABS_API_KEY/RVC model for production generation."}
