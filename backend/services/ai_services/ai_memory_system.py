"""AI memory helpers for storing user editing preferences.
Supports both lightweight JSON-file memory and DB-backed memory used by routes.
"""
import json
import os
from pathlib import Path
from typing import Any, Dict, Optional
from sqlalchemy.orm import Session
from models.advanced_models import AIMemory

MEMORY_DIR = "storage/ai_memory"
os.makedirs(MEMORY_DIR, exist_ok=True)


def _default() -> dict:
    return {"preferences": {}, "style_history": [], "frequent_commands": {}, "export_settings": {}}


def get_user_memory(user_id: int) -> dict:
    try:
        p = Path(MEMORY_DIR) / f"user_{user_id}.json"
        if not p.exists(): return _default()
        data = json.loads(p.read_text(encoding="utf-8"))
        return {**_default(), **data}
    except Exception:
        return _default()


def update_user_memory(user_id: int, command: str, action: str, settings: dict = {}) -> dict:
    try:
        mem = get_user_memory(user_id)
        mem["style_history"] = (mem.get("style_history") or [])[-49:] + [{"command": command, "action": action}]
        freq = mem.get("frequent_commands") or {}
        freq[command] = int(freq.get(command, 0)) + 1
        mem["frequent_commands"] = freq
        if settings:
            mem["preferences"].update(settings)
            if "export" in settings: mem["export_settings"].update(settings.get("export") or {})
        Path(MEMORY_DIR, f"user_{user_id}.json").write_text(json.dumps(mem, indent=2), encoding="utf-8")
        return mem
    except Exception:
        return _default()


def get_suggestions(user_id: int) -> list:
    try:
        freq = get_user_memory(user_id).get("frequent_commands") or {}
        return [cmd for cmd, _ in sorted(freq.items(), key=lambda kv: kv[1], reverse=True)[:5]]
    except Exception:
        return []


def infer_style_profile(preferences: Dict[str, Any]) -> Dict[str, Any]:
    last = str(preferences.get("last_command", "")).lower()
    return {
        "format": "reel" if "reel" in last or "short" in last else preferences.get("format", "standard"),
        "color_style": "cinematic" if "cinematic" in last else preferences.get("color_style", "balanced"),
        "subtitle_style": preferences.get("subtitle_style", "clean-bold"),
        "audio_style": "noise-reduced" if "noise" in last else preferences.get("audio_style", "natural"),
    }


def get_or_create_memory(db: Session, user_id: int, project_id: Optional[int] = None) -> AIMemory:
    row = db.query(AIMemory).filter(AIMemory.user_id == user_id, AIMemory.project_id == project_id).first()
    if not row:
        row = AIMemory(user_id=user_id, project_id=project_id, preferences={}, style_profile={})
        db.add(row); db.commit(); db.refresh(row)
    return row


def merge_preferences(db: Session, user_id: int, preferences: Dict[str, Any], project_id: Optional[int] = None) -> AIMemory:
    row = get_or_create_memory(db, user_id, project_id)
    current = row.preferences or {}; current.update(preferences or {})
    row.preferences = current; row.style_profile = infer_style_profile(current)
    db.commit(); db.refresh(row)
    return row
