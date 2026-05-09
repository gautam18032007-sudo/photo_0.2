from pathlib import Path
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session

from database.db import get_db
from models.file_model import File
from config.settings import settings
from utils.jwt_handler import get_current_user
from utils.file_handler import generate_filename
from services.ai_services.whisper_services import transcribe_to_srt

router = APIRouter()

class SubtitleRequest(BaseModel):
    file_id: int
    language: str = "auto"
    burn_in: bool = False

@router.post("/generate")
def generate_subtitles(body: SubtitleRequest, db: Session = Depends(get_db), current_user=Depends(get_current_user)):
    media = db.query(File).filter(File.id == body.file_id, File.owner_id == current_user.id).first()
    if not media:
        raise HTTPException(status_code=404, detail="File not found")
    out_name = generate_filename("subtitles", ".srt")
    out_path = Path(settings.OUTPUT_DIR) / out_name
    result = transcribe_to_srt(media.path, str(out_path), body.language)
    return {"status": result["status"], "subtitle_path": f"/outputs/{out_name}", "language": body.language, "burn_in_ready": body.burn_in, "message": "Subtitle API is wired. It writes SRT now and is Whisper-ready for real transcription."}
