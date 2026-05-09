from datetime import datetime
from typing import Any, Dict, Optional
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session

from database.db import get_db
from models.project_model import Project
from models.advanced_models import AIHistory
from utils.jwt_handler import get_current_user
from services.ai_services.openai_integration import build_edit_plan
from services.ai_services.ai_memory_system import get_or_create_memory, merge_preferences, update_user_memory, get_suggestions, get_user_memory

router = APIRouter()

class AICommand(BaseModel):
    command: str
    project_id: Optional[int] = None
    context: Dict[str, Any] = {}

class AIMemoryUpdate(BaseModel):
    project_id: Optional[int] = None
    preferences: Dict[str, Any] = {}


def _check_project(db: Session, project_id: Optional[int], user_id: int):
    if not project_id:
        return None
    project = db.query(Project).filter(Project.id == project_id, Project.owner_id == user_id).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    return project

@router.post("/command")
def run_command(body: AICommand, db: Session = Depends(get_db), current_user=Depends(get_current_user)):
    if not body.command.strip():
        raise HTTPException(status_code=400, detail="Command is required")
    _check_project(db, body.project_id, current_user.id)
    memory = get_or_create_memory(db, current_user.id, body.project_id)
    plan = build_edit_plan(body.command, {**(body.context or {}), "memory": memory.preferences or {}})
    hist = AIHistory(user_id=current_user.id, project_id=body.project_id, command=body.command, action=plan.get("action", "general"), result=plan, created_at=datetime.utcnow())
    db.add(hist)
    # save last AI behavior into memory automatically
    merge_preferences(db, current_user.id, {"last_command": body.command, "preferred_action": plan.get("action", "general")}, body.project_id)
    try:
        update_user_memory(current_user.id, body.command, plan.get("action", "general"), body.context or {})
    except Exception:
        pass
    db.commit()
    db.refresh(hist)
    return {"status": "accepted", "history_id": hist.id, "command": body.command, "plan": plan, "message": "AI command mapped and memory updated."}

@router.get("/history")
def history(project_id: Optional[int] = None, db: Session = Depends(get_db), current_user=Depends(get_current_user)):
    q = db.query(AIHistory).filter(AIHistory.user_id == current_user.id)
    if project_id:
        q = q.filter(AIHistory.project_id == project_id)
    rows = q.order_by(AIHistory.created_at.desc()).limit(50).all()
    return {"history": [{"id": r.id, "project_id": r.project_id, "command": r.command, "action": r.action, "result": r.result or {}, "created_at": r.created_at} for r in rows], "suggestions": get_suggestions(current_user.id)}

@router.get("/memory")
def get_memory(project_id: Optional[int] = None, db: Session = Depends(get_db), current_user=Depends(get_current_user)):
    _check_project(db, project_id, current_user.id)
    row = get_or_create_memory(db, current_user.id, project_id)
    return {"memory": {"id": row.id, "project_id": row.project_id, "preferences": row.preferences or {}, "style_profile": row.style_profile or {}, "file_memory": get_user_memory(current_user.id)}}

@router.post("/memory")
def save_memory(body: AIMemoryUpdate, db: Session = Depends(get_db), current_user=Depends(get_current_user)):
    _check_project(db, body.project_id, current_user.id)
    row = merge_preferences(db, current_user.id, body.preferences, body.project_id)
    return {"message": "AI memory saved", "memory": {"id": row.id, "project_id": row.project_id, "preferences": row.preferences or {}, "style_profile": row.style_profile or {}}}
