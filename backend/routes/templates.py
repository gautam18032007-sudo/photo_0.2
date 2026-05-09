from typing import Any, Dict, Optional
from fastapi import APIRouter, Depends
from pydantic import BaseModel
from sqlalchemy.orm import Session

from database.db import get_db
from models.advanced_models import Template
from utils.jwt_handler import get_current_user

router = APIRouter()

class TemplateCreate(BaseModel):
    template_name: str
    template_type: str = "video"
    settings_json: Dict[str, Any] = {}

@router.get("")
@router.get("/")
def list_templates(db: Session = Depends(get_db), current_user=Depends(get_current_user)):
    rows = db.query(Template).filter((Template.owner_id == None) | (Template.owner_id == current_user.id)).order_by(Template.created_at.desc()).all()
    if not rows:
        defaults = [
            Template(template_name="Cinematic Reel", template_type="video", settings_json={"ratio":"9:16","transitions":"smooth","grade":"cinematic"}),
            Template(template_name="Podcast Clean Audio", template_type="audio", settings_json={"noise_reduction":0.75,"voice_enhance":True}),
            Template(template_name="AI Thumbnail", template_type="image", settings_json={"size":"1280x720","style":"bold"}),
        ]
        db.add_all(defaults); db.commit(); rows = defaults
    return {"templates": [{"id": r.id, "template_name": r.template_name, "template_type": r.template_type, "settings_json": r.settings_json or {}} for r in rows]}

@router.post("")
@router.post("/")
def create_template(body: TemplateCreate, db: Session = Depends(get_db), current_user=Depends(get_current_user)):
    row = Template(owner_id=current_user.id, template_name=body.template_name, template_type=body.template_type, settings_json=body.settings_json)
    db.add(row); db.commit(); db.refresh(row)
    return {"id": row.id, "template_name": row.template_name, "template_type": row.template_type, "settings_json": row.settings_json or {}}
