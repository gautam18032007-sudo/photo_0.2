from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database.db import get_db
from models.project_model import Project
from utils.storage import get_url
from utils.jwt_handler import get_current_user

router = APIRouter()

IMAGE_EXTS = (".jpg", ".jpeg", ".png", ".webp", ".gif", ".bmp", ".tiff")
VIDEO_EXTS = (".mp4", ".mov", ".avi", ".mkv", ".webm")
AUDIO_EXTS = (".wav", ".mp3", ".ogg", ".flac", ".aac", ".m4a")

@router.post("/process")
def process(
    data: dict,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    from tasks.ai_tasks import process_image_task, process_video_task, process_audio_task
    
    file_path = data.get("file", "")
    action = data.get("action", "auto")
    project_id = data.get("project_id")
    
    if not file_path:
        raise HTTPException(status_code=400, detail="No file provided")
    
    # Update project status if linked
    if project_id:
        project = db.query(Project).filter(
            Project.id == project_id,
            Project.owner_id == current_user["user_id"]
        ).first()
        if project:
            project.status = "processing"
            db.commit()
    
    # Route to correct Celery task
    lower = file_path.lower()
    if lower.endswith(IMAGE_EXTS):
        task = process_image_task.delay(file_path, action, current_user["user_id"])
        return {"status": "queued", "task_id": task.id, "type": "image"}
    elif lower.endswith(VIDEO_EXTS):
        task = process_video_task.delay(file_path, current_user["user_id"])
        return {"status": "queued", "task_id": task.id, "type": "video"}
    elif lower.endswith(AUDIO_EXTS):
        task = process_audio_task.delay(file_path, current_user["user_id"])
        return {"status": "queued", "task_id": task.id, "type": "audio"}
    else:
        raise HTTPException(status_code=400, detail="Unsupported file format")

@router.get("/process/status/{task_id}")
def get_status(task_id: str, db: Session = Depends(get_db)):
    from tasks.celery_app import celery
    result = celery.AsyncResult(task_id)
    
    response = {
        "task_id": task_id,
        "status": result.status,
        "ready": result.ready(),
    }
    
    if result.ready():
        if result.successful():
            res = result.result
            response["result"] = res
            if res and res.get("output"):
                response["url"] = get_url(res["output"])
                response["output_path"] = res["output"]
        else:
            response["error"] = str(result.result)
    
    return response
