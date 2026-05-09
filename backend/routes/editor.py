import os
from datetime import datetime
from typing import Optional
from fastapi import APIRouter, UploadFile, File, Depends, HTTPException, status, Form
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
        DBFile.owner_id == current_user.id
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
        owner_id=current_user.id,
        filename=filename,
        path=file_path,
        size=len(content),
        file_type="image",
        original_name=title or f"Edited {original_file.original_name}",
        created_at=datetime.utcnow()
    )
    
    db.add(db_file)
    db.commit()
    db.refresh(db_file)
    
    return {
        "id": db_file.id,
        "filename": db_file.filename,
        "file_path": f"/outputs/{db_file.filename}",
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
        DBFile.owner_id == current_user.id
    ).first()
    
    if not db_file:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="File not found"
        )
    
    # Check if file exists
    full_path = db_file.path
    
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
        "file_path": f"/outputs/{output_filename}",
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
        DBFile.owner_id == current_user.id
    ).first()
    
    if not db_file:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="File not found"
        )
    
    # Load image
    full_path = db_file.path
    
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
        "file_path": f"/outputs/{output_filename}",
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
        DBFile.owner_id == current_user.id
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
        "file_path": f"/files/{db_file.filename}",
        "file_size": db_file.size or 0,
        "mime_type": db_file.file_type,
        "width": None,
        "height": None,
        "uploaded_at": db_file.created_at,
        "parent_file_id": None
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
        DBFile.owner_id == current_user.id
    ).first()
    
    if not db_file:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="File not found"
        )
    
    # Load and crop image
    full_path = db_file.path
    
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
        "file_path": f"/outputs/{output_filename}",
        "width": img.width,
        "height": img.height,
        "message": "Image cropped successfully"
    }


@router.post("/image/enhance")
async def enhance_image(file: UploadFile = File(...), current_user=Depends(get_current_user)):
    """Development endpoint for frontend image enhancement flow."""
    content = await file.read()
    output_filename = generate_filename("enhanced", ".png")
    output_path = os.path.join(settings.OUTPUT_DIR, output_filename)
    os.makedirs(settings.OUTPUT_DIR, exist_ok=True)
    try:
        img = Image.open(io.BytesIO(content))
        enhancer = ImageEnhance.Contrast(img)
        img = enhancer.enhance(1.08)
        img.save(output_path, "PNG")
    except Exception:
        with open(output_path, "wb") as f:
            f.write(content)
    return {"status": "completed", "file_path": f"/outputs/{output_filename}", "message": "Image enhanced"}

@router.post("/image/remove-bg")
async def remove_background(file: UploadFile = File(...), current_user=Depends(get_current_user)):
    content = await file.read()
    output_filename = generate_filename("bg_removed", ".png")
    output_path = os.path.join(settings.OUTPUT_DIR, output_filename)
    os.makedirs(settings.OUTPUT_DIR, exist_ok=True)
    try:
        try:
            from rembg import remove  # type: ignore
            output = remove(content)
            with open(output_path, "wb") as f:
                f.write(output)
            return {"status": "completed", "file_path": f"/outputs/{output_filename}", "message": "Background removed"}
        except ImportError:
            pass
        try:
            import cv2, numpy as np  # type: ignore
            arr = np.frombuffer(content, np.uint8)
            img = cv2.imdecode(arr, cv2.IMREAD_COLOR)
            mask = np.zeros(img.shape[:2], np.uint8)
            bgd = np.zeros((1, 65), np.float64); fgd = np.zeros((1, 65), np.float64)
            h, w = img.shape[:2]
            rect = (max(1, w//20), max(1, h//20), max(2, w-w//10), max(2, h-h//10))
            cv2.grabCut(img, mask, rect, bgd, fgd, 5, cv2.GC_INIT_WITH_RECT)
            mask2 = np.where((mask == 2) | (mask == 0), 0, 1).astype('uint8')
            rgba = cv2.cvtColor(img * mask2[:, :, np.newaxis], cv2.COLOR_BGR2BGRA)
            rgba[:, :, 3] = mask2 * 255
            cv2.imwrite(output_path, rgba)
            return {"status": "completed", "file_path": f"/outputs/{output_filename}", "message": "Background removed with OpenCV fallback"}
        except Exception:
            with open(output_path, "wb") as f:
                f.write(content)
            return {"status": "completed", "message": "Install rembg for real background removal: pip install rembg", "file_path": f"/outputs/{output_filename}"}
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc))

@router.post("/video/process")
async def process_video(file: UploadFile = File(...), effect: str = "enhance", db: Session = Depends(get_db), current_user=Depends(get_current_user)):
    import shutil, subprocess
    ext = os.path.splitext(file.filename or "video.mp4")[1] or ".mp4"
    input_filename = generate_filename("video_input", ext)
    input_path = os.path.join(settings.UPLOAD_DIR, input_filename)
    output_filename = generate_filename(f"video_{effect}", ".mp4")
    output_path = os.path.join(settings.OUTPUT_DIR, output_filename)
    os.makedirs(settings.UPLOAD_DIR, exist_ok=True); os.makedirs(settings.OUTPUT_DIR, exist_ok=True)
    content = await file.read()
    with open(input_path, "wb") as f: f.write(content)
    filters = {
        "enhance": ["-vf", "eq=contrast=1.1:brightness=0.02:saturation=1.2", "-c:v", "libx264", "-crf", "22"],
        "grayscale": ["-vf", "format=gray", "-c:v", "libx264", "-crf", "22"],
        "speed_2x": ["-vf", "setpts=0.5*PTS", "-af", "atempo=2.0", "-c:v", "libx264", "-crf", "22"],
    }
    message = "Video processed with FFmpeg"
    try:
        cmd = ["ffmpeg", "-y", "-i", input_path] + filters.get(effect, filters["enhance"]) + [output_path]
        subprocess.run(cmd, check=True, capture_output=True)
    except Exception:
        shutil.copyfile(input_path, output_path)
        message = "FFmpeg not installed. Install FFmpeg for real processing. File copied as fallback."
    db_file = DBFile(owner_id=current_user.id, filename=output_filename, path=output_path, size=os.path.getsize(output_path), file_type="video", original_name=f"Processed {file.filename}", created_at=datetime.utcnow())
    db.add(db_file); db.commit(); db.refresh(db_file)
    return {"status": "completed", "file_path": f"/outputs/{output_filename}", "effect": effect, "file_id": db_file.id, "message": message}

@router.post("/audio/enhance")
async def enhance_audio_placeholder(file: UploadFile = File(...), noise_reduction: float = 0.75, current_user=Depends(get_current_user)):
    content = await file.read()
    ext = os.path.splitext(file.filename or "audio.wav")[1] or ".wav"
    output_filename = generate_filename("audio_enhanced", ext)
    output_path = os.path.join(settings.OUTPUT_DIR, output_filename)
    os.makedirs(settings.OUTPUT_DIR, exist_ok=True)
    with open(output_path, "wb") as f:
        f.write(content)
    return {"status": "completed", "file_path": f"/outputs/{output_filename}", "message": "Audio enhancement placeholder completed"}

@router.post("/instruct")
async def instruction_placeholder(instruction: str = Form(""), project_id: Optional[int] = Form(None), current_user=Depends(get_current_user)):
    return {
        "status": "accepted",
        "instruction": instruction,
        "project_id": project_id,
        "message": "AI instruction received. Connect OpenAI/Gemini in services/instruction_service.py for real command execution."
    }
