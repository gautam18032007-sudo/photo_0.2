from fastapi import APIRouter, UploadFile, File, Form, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from database.db import get_db
from models.file import File as DBFile
from utils.storage import save_file, get_url, generate_uuid_filename
from utils.jwt_handler import get_current_user
from config.settings import settings
from io import BytesIO

router = APIRouter(tags=["upload"])

ALLOWED_TYPES = {
    "image": ["image/jpeg", "image/png", "image/webp", "image/jpg", "image/gif", "image/bmp", "image/tiff"],
    "video": ["video/mp4", "video/quicktime", "video/x-msvideo", "video/mov", "video/avi", "video/webm", "video/mkv"],
    "audio": ["audio/wav", "audio/mpeg", "audio/mp3", "audio/ogg", "audio/flac", "audio/aac", "audio/m4a"],
}

EXT_MAP = {
    ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png",
    ".webp": "image/webp", ".gif": "image/gif", ".bmp": "image/bmp",
    ".mp4": "video/mp4", ".mov": "video/quicktime", ".avi": "video/x-msvideo",
    ".mkv": "video/mkv", ".webm": "video/webm",
    ".wav": "audio/wav", ".mp3": "audio/mpeg", ".ogg": "audio/ogg",
    ".flac": "audio/flac", ".aac": "audio/aac", ".m4a": "audio/aac",
}

def classify_file(filename: str, content_type: str) -> str:
    ext = os.path.splitext(filename)[1].lower()
    if content_type in [t for types in ALLOWED_TYPES.values() for t in types]:
        for ft, types in ALLOWED_TYPES.items():
            if content_type in types:
                return ft
    if ext in EXT_MAP:
        mapped = EXT_MAP[ext]
        for ft, types in ALLOWED_TYPES.items():
            if mapped in types:
                return ft
    raise HTTPException(status_code=400, detail=f"Unsupported file type: {content_type} (ext: {ext})")

import os

@router.post("/upload")
async def upload_file(
    file: UploadFile = File(...),
    project_id: int = Form(None),
    db: AsyncSession = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    content = await file.read()
    size_mb = len(content) / (1024 * 1024)
    if size_mb > settings.UPLOAD_MAX_SIZE_MB:
        raise HTTPException(status_code=413, detail=f"File too large: {size_mb:.1f}MB > {settings.UPLOAD_MAX_SIZE_MB}MB limit")
    
    from starlette.datastructures import UploadFile as StarletteUploadFile
    file.file = BytesIO(content)
    
    file_type = classify_file(file.filename, file.content_type or "")
    unique_name = generate_uuid_filename(file.filename)
    file_path = save_file(file, unique_name, subdir="uploads")
    
    db_file = DBFile(
        filename=unique_name,
        original_name=file.filename,
        path=file_path,
        file_type=file_type,
        size=len(content),
        project_id=project_id,
        owner_id=current_user["user_id"]
    )
    db.add(db_file)
    await db.commit()
    await db.refresh(db_file)
    
    return {
        "file_id": db_file.id,
        "filename": unique_name,
        "original_name": file.filename,
        "file_path": file_path,
        "file_type": file_type,
        "size_mb": round(size_mb, 2),
        "url": f"/files/uploads/{unique_name}"
    }

@router.get("/files/{file_id}")
async def get_file(file_id: int, db: AsyncSession = Depends(get_db), current_user: dict = Depends(get_current_user)):
    result = await db.execute(select(DBFile).where(DBFile.id == file_id, DBFile.owner_id == current_user["user_id"]))
    f = result.scalar_one_or_none()
    if not f:
        raise HTTPException(status_code=404, detail="File not found")
    return {
        "id": f.id,
        "filename": f.filename,
        "original_name": f.original_name,
        "file_type": f.file_type,
        "url": f"/files/uploads/{f.filename}",
        "created_at": f.created_at
    }
