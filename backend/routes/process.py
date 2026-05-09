from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from database.db import get_db
from models.project_model import Project
from utils.jwt_handler import get_current_user

router = APIRouter()

IMAGE_EXTS = (".jpg", ".jpeg", ".png", ".webp", ".gif", ".bmp", ".tiff")
VIDEO_EXTS = (".mp4", ".mov", ".avi", ".mkv", ".webm")
AUDIO_EXTS = (".wav", ".mp3", ".ogg", ".flac", ".aac", ".m4a")


def _media_type(path: str):
    lower = path.lower()
    if lower.endswith(IMAGE_EXTS):
        return "image"
    if lower.endswith(VIDEO_EXTS):
        return "video"
    if lower.endswith(AUDIO_EXTS):
        return "audio"
    return None


@router.post("")
@router.post("/")
def process_media(data: dict, db: Session = Depends(get_db), current_user=Depends(get_current_user)):
    """Queue or simulate media processing.

    This endpoint is safe for development: if Celery/Redis is not running it returns a
    local `completed` response instead of crashing. Add real Celery workers for production.
    """
    file_path = data.get("file") or data.get("file_path") or ""
    action = data.get("action", "auto")
    project_id = data.get("project_id")

    if not file_path:
        raise HTTPException(status_code=400, detail="No file provided")

    media_type = _media_type(file_path)
    if not media_type:
        raise HTTPException(status_code=400, detail="Unsupported file format")

    if project_id:
        project = db.query(Project).filter(Project.id == project_id, Project.owner_id == current_user.id).first()
        if project:
            project.status = "processing"
            db.commit()

    try:
        from tasks.ai_tasks import process_image_task, process_video_task, process_audio_task
        if media_type == "image":
            task = process_image_task.delay(file_path, action, current_user.id)
        elif media_type == "video":
            task = process_video_task.delay(file_path, current_user.id)
        else:
            task = process_audio_task.delay(file_path, current_user.id)
        return {"status": "queued", "task_id": task.id, "type": media_type}
    except Exception as exc:
        # Development fallback so the frontend can continue working without Redis/Celery.
        if project_id:
            project = db.query(Project).filter(Project.id == project_id, Project.owner_id == current_user.id).first()
            if project:
                project.status = "done"
                project.result_path = file_path
                db.commit()
        return {
            "status": "completed",
            "type": media_type,
            "action": action,
            "output_path": file_path,
            "url": file_path,
            "message": "Development fallback used. Start Redis/Celery for real background processing.",
        }


@router.get("/status/{task_id}")
def get_status(task_id: str):
    try:
        from services.celery_app import celery
        result = celery.AsyncResult(task_id)
        response = {"task_id": task_id, "status": result.status, "ready": result.ready()}
        if result.ready():
            if result.successful():
                response["result"] = result.result
            else:
                response["error"] = str(result.result)
        return response
    except Exception:
        return {"task_id": task_id, "status": "unknown", "ready": False, "message": "Celery is not available"}
