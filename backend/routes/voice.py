from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy.orm import Session
from database.db import get_db
from utils.jwt_handler import get_current_user

router = APIRouter()

VOICE_CLONE_MAX_DAILY = 5

def check_voice_quota(user_id: int, db: Session):
    # In production, query a usage table; here we just allow
    return True

@router.post("/voice-clone")
def clone(
    data: dict,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    # Permission check
    if not data.get("permission"):
        raise HTTPException(status_code=403, detail="Voice cloning requires explicit consent. Set permission=true to confirm you have rights to clone this voice.")
    
    # Misuse protection: require speaker_wav path
    speaker_wav = data.get("speaker_wav")
    if not speaker_wav:
        raise HTTPException(status_code=400, detail="speaker_wav is required")
    
    # Check file ownership
    from models.file_model import File
    file = db.query(File).filter(
        File.path.contains(speaker_wav.split("/")[-1]),
        File.owner_id == current_user["user_id"]
    ).first()
    
    if not file:
        raise HTTPException(status_code=403, detail="You can only clone voices from files you uploaded")
    
    # Quota check
    if not check_voice_quota(current_user["user_id"], db):
        raise HTTPException(status_code=429, detail="Daily voice clone quota exceeded")
    
    # TODO: Integrate actual TTS voice cloning
    return {"msg": "Voice clone request accepted", "status": "queued", "user_id": current_user["user_id"]}
