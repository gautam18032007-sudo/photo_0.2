"""OpenAI integration adapter with safe offline fallback."""
import json
import os
from typing import Any, Dict

try:
    from openai import OpenAI  # type: ignore
    HAS_OPENAI = True
except Exception:
    OpenAI = None
    HAS_OPENAI = False

OPENAI_API_KEY = os.getenv("OPENAI_API_KEY", "")
_client = OpenAI(api_key=OPENAI_API_KEY) if HAS_OPENAI and OPENAI_API_KEY else None


def _rule_action(command: str) -> str:
    text = (command or "").lower()
    if any(k in text for k in ["subtitle", "caption", "transcribe"]): return "subtitle"
    if any(k in text for k in ["reel", "short", "youtube", "instagram", "clip"]): return "conversion"
    if any(k in text for k in ["cinematic", "transition", "grade", "video"]): return "video"
    if any(k in text for k in ["noise", "voice", "audio", "dub"]): return "audio"
    if any(k in text for k in ["image", "background", "erase", "upscale", "thumbnail"]): return "image"
    return "general"


def build_edit_plan(command: str, context: Dict[str, Any] | None = None) -> Dict[str, Any]:
    action = _rule_action(command)
    return {
        "provider": "openai" if _client else "offline-rule-engine",
        "action": action,
        "confidence": 0.82,
        "steps": [
            "Read project timeline/media context",
            f"Map natural-language command to {action} editing workflow",
            "Apply safe preset and prepare preview state",
            "Queue render/export job when user confirms",
        ],
        "editor_patch": {"workflow": action, "command": command, "context_used": bool(context)},
    }


def run_ai_command(command: str, context: dict = {}) -> dict:
    if not _client:
        return {"status": "placeholder", "message": "Set OPENAI_API_KEY in .env", "action": _rule_action(command), "plan": build_edit_plan(command, context)}
    try:
        response = _client.chat.completions.create(
            model="gpt-4o-mini",
            messages=[
                {"role": "system", "content": "You are an AI video editor assistant. Respond with a JSON plan for editing."},
                {"role": "user", "content": command},
            ],
            response_format={"type": "json_object"},
        )
        text = response.choices[0].message.content or "{}"
        try: parsed = json.loads(text)
        except Exception: parsed = {"raw": text}
        return {"status": "success", "plan": parsed, "tokens_used": getattr(response.usage, "total_tokens", 0)}
    except Exception as exc:
        return {"status": "error", "message": str(exc), "plan": build_edit_plan(command, context)}


def generate_image_prompt(prompt: str) -> dict:
    if not _client:
        return {"status": "placeholder", "message": "Set OPENAI_API_KEY in .env", "prompt": prompt}
    try:
        result = _client.images.generate(model="dall-e-3", prompt=prompt, size="1024x1024", quality="standard", n=1)
        return {"status": "success", "url": result.data[0].url}
    except Exception as exc:
        return {"status": "error", "message": str(exc)}
