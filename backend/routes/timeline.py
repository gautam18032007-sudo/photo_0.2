from datetime import datetime
from typing import Any, Dict, List, Optional
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session

from database.db import get_db
from models.project_model import Project
from models.file_model import File
from models.advanced_models import TimelineTrack
from utils.jwt_handler import get_current_user

router = APIRouter()

class TimelineClip(BaseModel):
    track_type: str = "video"
    layer_order: int = 0
    start_time: float = 0
    end_time: float = 0
    clip_id: Optional[int] = None
    effects: Dict[str, Any] = {}
    keyframes: List[Dict[str, Any]] = []
    locked: bool = False
    muted: bool = False

class TimelineSave(BaseModel):
    tracks: List[TimelineClip]
    settings: Dict[str, Any] = {}


def _check_project(db, project_id, user_id):
    project = db.query(Project).filter(Project.id == project_id, Project.owner_id == user_id).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    return project


def _serialize(t: TimelineTrack):
    return {
        "id": t.id,
        "project_id": t.project_id,
        "track_type": t.track_type,
        "layer_order": t.layer_order,
        "start_time": t.start_time,
        "end_time": t.end_time,
        "clip_id": t.clip_id,
        "effects": t.effects or {},
        "keyframes": t.keyframes or [],
        "locked": bool(t.locked),
        "muted": bool(t.muted),
        "created_at": t.created_at,
        "updated_at": t.updated_at,
    }

@router.get("/{project_id}")
def get_timeline(project_id: int, db: Session = Depends(get_db), current_user=Depends(get_current_user)):
    project = _check_project(db, project_id, current_user.id)
    tracks = db.query(TimelineTrack).filter(TimelineTrack.project_id == project_id).order_by(TimelineTrack.layer_order, TimelineTrack.start_time).all()
    return {"project_id": project_id, "settings": project.settings or {}, "tracks": [_serialize(t) for t in tracks]}

@router.put("/{project_id}")
def save_timeline(project_id: int, body: TimelineSave, db: Session = Depends(get_db), current_user=Depends(get_current_user)):
    project = _check_project(db, project_id, current_user.id)
    for clip in body.tracks:
        if clip.clip_id:
            media = db.query(File).filter(File.id == clip.clip_id, File.owner_id == current_user.id).first()
            if not media:
                raise HTTPException(status_code=404, detail=f"File/clip {clip.clip_id} not found")
    db.query(TimelineTrack).filter(TimelineTrack.project_id == project_id).delete()
    for clip in body.tracks:
        db.add(TimelineTrack(
            project_id=project_id,
            track_type=clip.track_type,
            layer_order=clip.layer_order,
            start_time=clip.start_time,
            end_time=clip.end_time,
            clip_id=clip.clip_id,
            effects=clip.effects,
            keyframes=clip.keyframes,
            locked=1 if clip.locked else 0,
            muted=1 if clip.muted else 0,
        ))
    project.settings = {**(project.settings or {}), **body.settings, "timeline_updated_at": datetime.utcnow().isoformat()}
    project.updated_at = datetime.utcnow()
    db.commit()
    tracks = db.query(TimelineTrack).filter(TimelineTrack.project_id == project_id).order_by(TimelineTrack.layer_order, TimelineTrack.start_time).all()
    return {"message": "Timeline saved", "project_id": project_id, "tracks": [_serialize(t) for t in tracks]}

@router.post("/{project_id}/clip")
def add_clip(project_id: int, clip: TimelineClip, db: Session = Depends(get_db), current_user=Depends(get_current_user)):
    _check_project(db, project_id, current_user.id)
    t = TimelineTrack(project_id=project_id, **clip.model_dump(exclude={"locked", "muted"}), locked=1 if clip.locked else 0, muted=1 if clip.muted else 0)
    db.add(t)
    db.commit()
    db.refresh(t)
    return _serialize(t)
