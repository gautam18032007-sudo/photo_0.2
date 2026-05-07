import os
from datetime import datetime
from fastapi import APIRouter, UploadFile, File, Depends, HTTPException, status
from sqlalchemy.orm import Session
from pathlib import Path
from PIL import Image
import io

from database.db import get_db
from models.file_model import File as DBFile
from schemas.file_schema import FileUpload
from utils.jwt_handler import get_current_user
from utils.file_handler import save_uploaded_file, delete_file
from config.settings import settings

router = APIRouter()

# Allowed file types
ALLOWED_IMAGE_TYPES = {
    "image/jpeg": [".jpg", ".jpeg"],
    "image/png": [".png"],
    "image/webp": [".webp"],
    "image/gif": [".gif"],
    "image/bmp": [".bmp"],
}

def validate_image(file_content: bytes, filename: str) -> bool:
    """Validate if uploaded file is a valid image"""
    try:
        img = Image.open(io.BytesIO(file_content))
        img.verify()
        return True
    except Exception:
        return False

def get_image_dimensions(file_content: bytes) -> tuple:
    """Get image width and height"""
    try:
        img = Image.open(io.BytesIO(file_content))
        return img.width, img.height
    except Exception:
        return None, None

@router.post("/image", response_model=FileUpload, status_code=status.HTTP_201_CREATED)
async def upload_image(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    """
    Upload an image file.
    
    Supported formats: JPEG, PNG, WebP, GIF, BMP
    
    - **file**: Image file to upload (multipart/form-data)
    
    Returns file information with upload path and metadata.
    """
    # Validate file type
    if file.content_type not in ALLOWED_IMAGE_TYPES:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Unsupported file type. Allowed: {', '.join(ALLOWED_IMAGE_TYPES.keys())}"
        )
    
    # Read file content
    content = await file.read()
    file_size = len(content)
    
    # Check file size
    max_size_bytes = settings.UPLOAD_MAX_SIZE_MB * 1024 * 1024
    if file_size > max_size_bytes:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail=f"File too large. Maximum size: {settings.UPLOAD_MAX_SIZE_MB}MB"
        )
    
    # Validate image
    if not validate_image(content, file.filename):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid image file or corrupted image"
        )
    
    # Get image dimensions
    width, height = get_image_dimensions(content)
    
    # Save file
    try:
        file_path, saved_filename = await save_uploaded_file(
            file=file,
            content=content,
            upload_dir=settings.UPLOAD_DIR
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to save file: {str(e)}"
        )
    
    # Save to database
    db_file = DBFile(
        user_id=current_user.id,
        filename=saved_filename,
        file_path=file_path,
        file_size=file_size,
        mime_type=file.content_type,
        original_name=file.filename,
        width=width,
        height=height,
        uploaded_at=datetime.utcnow()
    )
    
    db.add(db_file)
    db.commit()
    db.refresh(db_file)
    
    return FileUpload(
        id=db_file.id,
        filename=db_file.filename,
        file_path=f"/files/{db_file.filename}",
        file_size=file_size,
        mime_type=file.content_type,
        uploaded_at=db_file.uploaded_at
    )

@router.get("/list", status_code=status.HTTP_200_OK)
async def list_uploads(
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user),
    skip: int = 0,
    limit: int = 20
):
    """
    Get list of uploaded files for current user.
    
    - **skip**: Number of records to skip
    - **limit**: Maximum records to return
    """
    files = db.query(DBFile).filter(
        DBFile.user_id == current_user.id
    ).offset(skip).limit(limit).all()
    
    return {
        "total": len(files),
        "files": [
            {
                "id": f.id,
                "filename": f.filename,
                "file_path": f"/files/{f.filename}",
                "file_size": f.file_size,
                "mime_type": f.mime_type,
                "width": f.width,
                "height": f.height,
                "uploaded_at": f.uploaded_at
            }
            for f in files
        ]
    }

@router.delete("/{file_id}", status_code=status.HTTP_200_OK)
async def delete_upload(
    file_id: int,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    """
    Delete an uploaded file.
    
    - **file_id**: ID of the file to delete
    """
    db_file = db.query(DBFile).filter(
        DBFile.id == file_id,
        DBFile.user_id == current_user.id
    ).first()
    
    if not db_file:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="File not found"
        )
    
    # Delete file from disk
    try:
        delete_file(db_file.file_path)
    size_mb = len(content) / (1024 * 1024)
    if size_mb > settings.UPLOAD_MAX_SIZE_MB:
        raise HTTPException(status_code=413, detail=f"File too large: {size_mb:.1f}MB > {settings.UPLOAD_MAX_SIZE_MB}MB")
    
    # Reset file
    from starlette.datastructures import UploadFile as StarletteUploadFile
    file.file = BytesIO(content)
    
    # Classify
    file_type = classify_file(file.filename, file.content_type or "")
    
    # Save
    unique_name = generate_uuid_filename(file.filename)
    file_path = save_file(file, unique_name, subdir="uploads")
    
    # DB record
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
    db.commit()
    db.refresh(db_file)
    
    rel_url = f"/files/uploads/{unique_name}"
    return {
        "file_id": db_file.id,
        "filename": unique_name,
        "original_name": file.filename,
        "file_path": file_path,
        "file_type": file_type,
        "size_mb": round(size_mb, 2),
        "url": rel_url
    }

@router.get("/files/{file_id}")
def get_file(file_id: int, db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    f = db.query(DBFile).filter(DBFile.id == file_id, DBFile.owner_id == current_user["user_id"]).first()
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
