import os
import io
from datetime import datetime
from typing import Optional

from fastapi import APIRouter, UploadFile, File, Depends, HTTPException, status, Form
from sqlalchemy.orm import Session
from PIL import Image

from database.db import get_db
from models.file_model import File as DBFile
from schemas.file_schema import FileUpload
from utils.jwt_handler import get_current_user
from utils.file_handler import save_uploaded_file, delete_file
from config.settings import settings

router = APIRouter()

ALLOWED_TYPES = {
    "image/jpeg": "image", "image/png": "image", "image/webp": "image", "image/gif": "image", "image/bmp": "image",
    "video/mp4": "video", "video/mpeg": "video", "video/quicktime": "video", "video/x-msvideo": "video", "video/webm": "video",
    "audio/mpeg": "audio", "audio/mp3": "audio", "audio/wav": "audio", "audio/x-wav": "audio", "audio/ogg": "audio", "audio/webm": "audio", "audio/flac": "audio", "audio/aac": "audio", "audio/mp4": "audio",
}


def _validate_image(content: bytes) -> bool:
    try:
        img = Image.open(io.BytesIO(content))
        img.verify()
        return True
    except Exception:
        return False


def _dimensions(content: bytes) -> tuple[Optional[int], Optional[int]]:
    try:
        img = Image.open(io.BytesIO(content))
        return img.width, img.height
    except Exception:
        return None, None


def _response(db_file: DBFile, mime_type: str | None = None):
    return {
        "id": db_file.id,
        "filename": db_file.filename,
        "original_name": db_file.original_name,
        "file_path": f"/files/{db_file.filename}",
        "url": f"/files/{db_file.filename}",
        "file_size": db_file.size or 0,
        "mime_type": mime_type or db_file.file_type,
        "file_type": db_file.file_type,
        "uploaded_at": db_file.created_at,
        "created_at": db_file.created_at,
    }


async def _save_any_file(file: UploadFile, db: Session, current_user, project_id: Optional[int] = None):
    if file.content_type not in ALLOWED_TYPES:
        raise HTTPException(status_code=400, detail=f"Unsupported file type: {file.content_type}")

    content = await file.read()
    file_size = len(content)
    max_size_bytes = settings.UPLOAD_MAX_SIZE_MB * 1024 * 1024
    if file_size > max_size_bytes:
        raise HTTPException(status_code=413, detail=f"File too large. Maximum size: {settings.UPLOAD_MAX_SIZE_MB}MB")

    file_type = ALLOWED_TYPES[file.content_type]
    if file_type == "image" and not _validate_image(content):
        raise HTTPException(status_code=400, detail="Invalid or corrupted image file")

    try:
        file_path, saved_filename = await save_uploaded_file(file=file, content=content, upload_dir=settings.UPLOAD_DIR)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to save file: {str(e)}")

    db_file = DBFile(
        owner_id=current_user.id,
        project_id=project_id,
        filename=saved_filename,
        original_name=file.filename,
        path=file_path,
        file_type=file_type,
        size=file_size,
        created_at=datetime.utcnow(),
    )
    db.add(db_file)
    db.commit()
    db.refresh(db_file)
    return _response(db_file, file.content_type)


@router.post("", status_code=status.HTTP_201_CREATED)
@router.post("/", status_code=status.HTTP_201_CREATED)
async def upload_file(
    file: UploadFile = File(...),
    project_id: Optional[int] = Form(None),
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    """Universal upload endpoint for image, video and audio."""
    return await _save_any_file(file, db, current_user, project_id)


@router.post("/image", response_model=FileUpload, status_code=status.HTTP_201_CREATED)
async def upload_image(file: UploadFile = File(...), db: Session = Depends(get_db), current_user=Depends(get_current_user)):
    if not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="Only image files are allowed on /upload/image")
    data = await _save_any_file(file, db, current_user)
    return FileUpload(**data)


@router.get("/list")
def list_uploads(db: Session = Depends(get_db), current_user=Depends(get_current_user), skip: int = 0, limit: int = 50):
    files = db.query(DBFile).filter(DBFile.owner_id == current_user.id).order_by(DBFile.created_at.desc()).offset(skip).limit(limit).all()
    return {"total": len(files), "files": [_response(f) for f in files]}


@router.get("/my-files")
def my_files(db: Session = Depends(get_db), current_user=Depends(get_current_user), skip: int = 0, limit: int = 100, file_type: Optional[str] = None):
    query = db.query(DBFile).filter(DBFile.owner_id == current_user.id)
    if file_type:
        query = query.filter(DBFile.file_type == file_type)
    files = query.order_by(DBFile.created_at.desc()).offset(skip).limit(limit).all()
    return {"files": [_response(f) for f in files], "total": len(files)}


@router.get("/{file_id}")
def get_file_info(file_id: int, db: Session = Depends(get_db), current_user=Depends(get_current_user)):
    db_file = db.query(DBFile).filter(DBFile.id == file_id, DBFile.owner_id == current_user.id).first()
    if not db_file:
        raise HTTPException(status_code=404, detail="File not found")
    return _response(db_file)


@router.delete("/{file_id}")
def delete_upload(file_id: int, db: Session = Depends(get_db), current_user=Depends(get_current_user)):
    db_file = db.query(DBFile).filter(DBFile.id == file_id, DBFile.owner_id == current_user.id).first()
    if not db_file:
        raise HTTPException(status_code=404, detail="File not found")
    try:
        delete_file(db_file.path)
    except Exception:
        pass
    db.delete(db_file)
    db.commit()
    return {"message": "File deleted successfully"}
