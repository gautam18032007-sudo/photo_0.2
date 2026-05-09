from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from pydantic import BaseModel

from database.db import get_db
from models.user_model import User
from utils.jwt_handler import get_current_user

router = APIRouter()

class ProfileUpdate(BaseModel):
    full_name: str | None = None

@router.get("/me")
def get_profile(user: User = Depends(get_current_user)):
    return {
        "id": user.id,
        "email": user.email,
        "full_name": user.full_name,
        "is_active": user.is_active,
        "created_at": user.created_at,
        "updated_at": user.updated_at,
    }

@router.patch("/me")
def update_profile(body: ProfileUpdate, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    if body.full_name is not None:
        user.full_name = body.full_name
    db.commit()
    db.refresh(user)
    return {"message": "Profile updated", "user": get_profile(user)}

@router.get("/me/activity")
def activity_log():
    return {"activity": [], "message": "Activity logging table is not configured yet"}


class SettingsUpdate(BaseModel):
    settings: dict = {}

@router.get("/settings")
def get_user_settings(user: User = Depends(get_current_user)):
    return {"settings": user.settings or {}}

@router.put("/settings")
def update_user_settings(body: SettingsUpdate, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    current = user.settings or {}
    current.update(body.settings or {})
    user.settings = current
    db.commit()
    db.refresh(user)
    return {"settings": user.settings or {}}
