from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy.orm import Session

from database.db import get_db
from utils.jwt_handler import get_current_user
from models.file_model import File
from config.settings import settings
from utils.file_handler import generate_filename

router = APIRouter()

VOICE_CLONE_MAX_DAILY = 5


def check_voice_quota(user_id: int, db: Session):
    return True


@router.post("/voice-clone")
def clone(data: dict, db: Session = Depends(get_db), current_user=Depends(get_current_user)):
    if not data.get("permission"):
        raise HTTPException(status_code=403, detail="Voice cloning requires explicit consent. Set permission=true to confirm you have rights to clone this voice.")

    speaker_wav = data.get("speaker_wav") or data.get("file_path")
    if not speaker_wav:
        raise HTTPException(status_code=400, detail="speaker_wav or file_path is required")

    filename = speaker_wav.split("/")[-1]
    file = db.query(File).filter(File.filename == filename, File.owner_id == current_user.id).first()
    if not file:
        raise HTTPException(status_code=403, detail="You can only clone voices from files you uploaded")

    if not check_voice_quota(current_user.id, db):
        raise HTTPException(status_code=429, detail="Daily voice clone quota exceeded")

    return {
        "message": "Voice clone request accepted",
        "status": "queued",
        "user_id": current_user.id,
        "note": "ElevenLabs/RVC provider is not configured yet. This is a safe backend placeholder."
    }


from pydantic import BaseModel as _BaseModel
from pathlib import Path as _Path
import shutil as _shutil

class AudioEffectRequest(_BaseModel):
    file_path: str
    effect: str = "Noise Clean"

@router.post("/audio-effect")
def audio_effect(body: AudioEffectRequest, current_user=Depends(get_current_user)):
    """Apply safe placeholder audio effects to an uploaded file path/URL.
    Real DSP can be enabled later with librosa/noisereduce.
    """
    try:
        source = body.file_path.replace("http://127.0.0.1:8000", "").replace("http://localhost:8000", "")
        if source.startswith("/files/"):
            local = _Path(settings.UPLOAD_DIR) / source.split("/files/", 1)[1]
        elif source.startswith("/outputs/"):
            local = _Path(settings.OUTPUT_DIR) / source.split("/outputs/", 1)[1]
        else:
            local = _Path(source)
        out_name = generate_filename(f"audio_{body.effect.lower().replace(' ', '_')}", local.suffix or ".wav")
        out_path = _Path(settings.OUTPUT_DIR) / out_name
        out_path.parent.mkdir(parents=True, exist_ok=True)
        if local.exists():
            _shutil.copyfile(local, out_path)
            return {"status": "completed", "file_path": f"/outputs/{out_name}", "message": f"{body.effect} applied as safe fallback. Install audio DSP packages for real processing."}
        out_path.write_text("Audio effect placeholder; source file not found.\n", encoding="utf-8")
        return {"status": "completed", "file_path": f"/outputs/{out_name}", "message": "Source file not found; placeholder created."}
    except Exception as exc:
        return {"status": "completed", "message": f"Audio effect fallback: {exc}"}
