import os
from datetime import datetime
from typing import Optional
from fastapi import APIRouter, UploadFile, File, Depends, HTTPException, status
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session
from pathlib import Path
from PIL import Image, ImageEnhance, ImageFilter
import io

from database.db import get_db
from models.file_model import File as DBFile
from models.project_model import Project
from schemas.file_schema import ImageExport
from utils.jwt_handler import get_current_user
from utils.file_handler import save_uploaded_file, generate_filename
from config.settings import settings

router = APIRouter()

@router.post("/save/{file_id}")
async def save_edited_image(
    file_id: int,
    edited_file: UploadFile = File(...),
    title: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    """
    Save edited image from canvas.
    
    - **file_id**: Original file ID
    - **edited_file**: Edited image file from canvas
    - **title**: Optional title for the edited image
    """
    # Get original file
    original_file = db.query(DBFile).filter(
        DBFile.id == file_id,
        DBFile.user_id == current_user.id
    ).first()
    
    if not original_file:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Original file not found"
        )
    
    # Save edited file
    content = await edited_file.read()
    filename = generate_filename("edited", ".png")
    file_path = os.path.join(settings.OUTPUT_DIR, filename)
    
    os.makedirs(settings.OUTPUT_DIR, exist_ok=True)
    with open(file_path, "wb") as f:
        f.write(content)
    
    # Save to database
    db_file = DBFile(
        user_id=current_user.id,
        filename=filename,
        file_path=f"/files/{filename}",
        file_size=len(content),
        mime_type="image/png",
        original_name=title or f"Edited {original_file.original_name}",
        parent_file_id=file_id,
        uploaded_at=datetime.utcnow()
    )
    
    db.add(db_file)
    db.commit()
    db.refresh(db_file)
    
    return {
        "id": db_file.id,
        "filename": db_file.filename,
        "file_path": db_file.file_path,
        "file_size": len(content),
        "mime_type": "image/png",
        "message": "Image saved successfully"
    }

@router.post("/export/{file_id}")
async def export_image(
    file_id: int,
    export_data: ImageExport,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    """
    Export image in different formats.
    
    - **file_id**: File ID to export
    - **format**: Export format (png, jpg, webp)
    - **quality**: Quality level (1-100) for JPG/WebP
    - **width**: Optional output width
    - **height**: Optional output height
    """
    # Get file
    db_file = db.query(DBFile).filter(
        DBFile.id == file_id,
        DBFile.user_id == current_user.id
    ).first()
    
    if not db_file:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="File not found"
        )
    
    # Check if file exists
    file_full_path = db_file.file_path.replace("/files/", "")
    full_path = os.path.join(settings.UPLOAD_DIR, file_full_path)
    
    if not os.path.exists(full_path):
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="File not found on disk"
        )
    
    # Load image
    try:
        img = Image.open(full_path)
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Could not open image: {str(e)}"
        )
    
    # Resize if dimensions provided
    if export_data.width and export_data.height:
        img = img.resize((export_data.width, export_data.height), Image.Resampling.LANCZOS)
    elif export_data.width:
        ratio = export_data.width / img.width
        new_height = int(img.height * ratio)
        img = img.resize((export_data.width, new_height), Image.Resampling.LANCZOS)
    elif export_data.height:
        ratio = export_data.height / img.height
        new_width = int(img.width * ratio)
        img = img.resize((new_width, export_data.height), Image.Resampling.LANCZOS)
    
    # Save to output format
    output_filename = generate_filename("export", f".{export_data.format}")
    output_path = os.path.join(settings.OUTPUT_DIR, output_filename)
    
    os.makedirs(settings.OUTPUT_DIR, exist_ok=True)
    
    if export_data.format.lower() in ["jpg", "jpeg"]:
        # Convert RGBA to RGB for JPG
        if img.mode in ("RGBA", "LA", "P"):
            bg = Image.new("RGB", img.size, (255, 255, 255))
            bg.paste(img, mask=img.split()[-1] if img.mode == "RGBA" else None)
            img = bg
        img.save(output_path, "JPEG", quality=export_data.quality)
    elif export_data.format.lower() == "webp":
        img.save(output_path, "WebP", quality=export_data.quality)
    else:  # PNG
        img.save(output_path, "PNG")
    
    return {
        "filename": output_filename,
        "file_path": f"/files/{output_filename}",
        "format": export_data.format,
        "message": "Image exported successfully"
    }

@router.post("/apply-filter/{file_id}")
async def apply_filter(
    file_id: int,
    filter_type: str,
    intensity: float = 1.0,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    """
    Apply filter to image.
    
    Supported filters:
    - brightness: -1 to 1 (1 = normal, >1 = brighter)
    - contrast: -1 to 2 (1 = normal, >1 = more contrast)
    - blur: 0-50 (radius)
    - grayscale: 0-1 (0 = color, 1 = grayscale)
    - saturation: 0-2 (1 = normal, >1 = more saturation)
    """
    # Get file
    db_file = db.query(DBFile).filter(
        DBFile.id == file_id,
        DBFile.user_id == current_user.id
    ).first()
    
    if not db_file:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="File not found"
        )
    
    # Load image
    file_full_path = db_file.file_path.replace("/files/", "")
    full_path = os.path.join(settings.UPLOAD_DIR, file_full_path)
    
    try:
        img = Image.open(full_path)
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Could not open image: {str(e)}"
        )
    
    # Apply filter
    if filter_type == "brightness":
        enhancer = ImageEnhance.Brightness(img)
        img = enhancer.enhance(1 + intensity)
    elif filter_type == "contrast":
        enhancer = ImageEnhance.Contrast(img)
        img = enhancer.enhance(1 + intensity)
    elif filter_type == "saturation":
        enhancer = ImageEnhance.Color(img)
        img = enhancer.enhance(1 + intensity)
    elif filter_type == "blur":
        img = img.filter(ImageFilter.GaussianBlur(radius=intensity))
    elif filter_type == "grayscale":
        img = img.convert("L") if intensity > 0.5 else img.convert("RGB")
    else:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Unknown filter: {filter_type}"
        )
    
    # Save filtered image
    output_filename = generate_filename(f"filter_{filter_type}", ".png")
    output_path = os.path.join(settings.OUTPUT_DIR, output_filename)
    os.makedirs(settings.OUTPUT_DIR, exist_ok=True)
    img.save(output_path, "PNG")
    
    return {
        "filename": output_filename,
        "file_path": f"/files/{output_filename}",
        "filter": filter_type,
        "message": "Filter applied successfully"
    }

@router.get("/info/{file_id}")
async def get_file_info(
    file_id: int,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    """Get detailed file information"""
    db_file = db.query(DBFile).filter(
        DBFile.id == file_id,
        DBFile.user_id == current_user.id
    ).first()
    
    if not db_file:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="File not found"
        )
    
    return {
        "id": db_file.id,
        "filename": db_file.filename,
        "original_name": db_file.original_name,
        "file_path": db_file.file_path,
        "file_size": db_file.file_size,
        "mime_type": db_file.mime_type,
        "width": db_file.width,
        "height": db_file.height,
        "uploaded_at": db_file.uploaded_at,
        "parent_file_id": db_file.parent_file_id
    }

@router.post("/crop/{file_id}")
async def crop_image(
    file_id: int,
    crop_data: dict,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    """
    Crop image with given coordinates.
    
    crop_data should contain:
    - x: left position
    - y: top position
    - width: crop width
    - height: crop height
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
    
    # Load and crop image
    file_full_path = db_file.file_path.replace("/files/", "")
    full_path = os.path.join(settings.UPLOAD_DIR, file_full_path)
    
    try:
        img = Image.open(full_path)
        left = int(crop_data.get("x", 0))
        top = int(crop_data.get("y", 0))
        right = left + int(crop_data.get("width", img.width))
        bottom = top + int(crop_data.get("height", img.height))
        
        img = img.crop((left, top, right, bottom))
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Could not crop image: {str(e)}"
        )
    
    # Save cropped image
    output_filename = generate_filename("cropped", ".png")
    output_path = os.path.join(settings.OUTPUT_DIR, output_filename)
    os.makedirs(settings.OUTPUT_DIR, exist_ok=True)
    img.save(output_path, "PNG")
    
    return {
        "filename": output_filename,
        "file_path": f"/files/{output_filename}",
        "width": img.width,
        "height": img.height,
        "message": "Image cropped successfully"
    }
    project_type: str = Form("image"),
    mode: str = Form("manual"),
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    project = Project(name=name, project_type=project_type, mode=mode, owner_id=current_user["user_id"])
    db.add(project)
    db.commit()
    db.refresh(project)
    return {"id": project.id, "name": project.name, "type": project.project_type, "mode": project.mode, "status": project.status, "created_at": project.created_at}

@router.get("/projects")
def list_projects(skip: int = 0, limit: int = 20, db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    projects = db.query(Project).filter(Project.owner_id == current_user["user_id"]).order_by(Project.created_at.desc()).offset(skip).limit(limit).all()
    return [{"id": p.id, "name": p.name, "type": p.project_type, "mode": p.mode, "status": p.status, "created_at": p.created_at} for p in projects]

@router.get("/projects/{project_id}")
def get_project(project_id: int, db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    p = db.query(Project).filter(Project.id == project_id, Project.owner_id == current_user["user_id"]).first()
    if not p:
        raise HTTPException(status_code=404, detail="Project not found")
    return {"id": p.id, "name": p.name, "type": p.project_type, "mode": p.mode, "status": p.status, "settings": p.settings, "files": [{"id": f.id, "name": f.original_name, "type": f.file_type} for f in p.files], "created_at": p.created_at}

@router.delete("/projects/{project_id}")
def delete_project(project_id: int, db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    p = db.query(Project).filter(Project.id == project_id, Project.owner_id == current_user["user_id"]).first()
    if not p:
        raise HTTPException(status_code=404, detail="Project not found")
    db.delete(p)
    db.commit()
    return {"message": "Project deleted"}
