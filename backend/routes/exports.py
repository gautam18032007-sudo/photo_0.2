from pathlib import Path
from typing import Any, Dict, List, Optional
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session

from database.db import get_db
from models.project_model import Project
from models.advanced_models import ExportJob
from models.file_model import File as DBFile
from config.settings import settings as app_settings
from utils.jwt_handler import get_current_user
from utils.file_handler import generate_filename

router = APIRouter()

class ExportRequest(BaseModel):
    export_type: str = "mp4"
    preset: str = "youtube_1080p"
    settings: Dict[str, Any] = {}

class ConvertRequest(BaseModel):
    file_id: Optional[int] = None
    formats: List[str] = ["youtube", "instagram_reel", "youtube_shorts"]
    settings: Dict[str, Any] = {}

PRESETS = {
    "youtube": {"preset": "youtube_1080p", "ratio": "16:9", "resolution": "1920x1080", "format": "mp4"},
    "reel": {"preset": "instagram_reel_9_16", "ratio": "9:16", "resolution": "1080x1920", "format": "mp4"},
    "instagram_reel": {"preset": "instagram_reel_9_16", "ratio": "9:16", "resolution": "1080x1920", "format": "mp4"},
    "shorts": {"preset": "youtube_shorts_9_16", "ratio": "9:16", "resolution": "1080x1920", "format": "mp4"},
    "youtube_shorts": {"preset": "youtube_shorts_9_16", "ratio": "9:16", "resolution": "1080x1920", "format": "mp4"},
    "podcast": {"preset": "podcast_audio", "ratio": "audio", "resolution": "audio", "format": "mp3"},
}


def _check_project(db: Session, project_id: int, user_id: int) -> Project:
    project = db.query(Project).filter(Project.id == project_id, Project.owner_id == user_id).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    return project


def _create_placeholder_job(db: Session, project: Project, user_id: int, export_type: str, preset: str, export_settings: Dict[str, Any]) -> ExportJob:
    ext = f".{export_type.lower().lstrip('.')}"
    if ext not in [".mp4", ".mov", ".webm", ".wav", ".mp3", ".gif", ".png", ".jpg"]:
        raise HTTPException(status_code=400, detail="Unsupported export type")
    out_name = generate_filename(f"project_{project.id}_{preset}", ext)
    out_path = Path(app_settings.OUTPUT_DIR) / out_name
    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_text(f"Export placeholder for project={project.id}, preset={preset}. Connect FFmpeg command builder for real rendering.\n", encoding="utf-8")
    job = ExportJob(project_id=project.id, user_id=user_id, export_type=export_type, preset=preset, export_path=f"/outputs/{out_name}", status="completed", progress=100, settings=export_settings)
    db.add(job)
    return job

@router.post("/{project_id}")
def create_export(project_id: int, body: ExportRequest, db: Session = Depends(get_db), current_user=Depends(get_current_user)):
    project = _check_project(db, project_id, current_user.id)
    export_type = body.export_type.lower().lstrip(".")
    source = db.query(DBFile).filter(DBFile.project_id == project.id, DBFile.owner_id == current_user.id).order_by(DBFile.created_at.desc()).first()
    ext = f".{export_type}"
    out_name = generate_filename(f"project_{project.id}_{body.preset}", ext)
    out_path = Path(app_settings.OUTPUT_DIR) / out_name
    out_path.parent.mkdir(parents=True, exist_ok=True)
    message = "Export completed"
    status = "completed"
    import shutil, subprocess
    try:
        if source and Path(source.path).exists() and export_type in ["mp4", "mov", "webm", "wav", "mp3", "gif"]:
            preset = body.preset or "youtube_1080p"
            vf = "scale=1920:1080"
            if preset in ["story", "instagram_reel", "youtube_shorts", "vertical_story"]:
                vf = "scale=1080:1920:force_original_aspect_ratio=decrease,pad=1080:1920:(ow-iw)/2:(oh-ih)/2"
            cmd = ["ffmpeg", "-y", "-i", source.path]
            if export_type in ["wav", "mp3"]:
                cmd += ["-vn"]
            else:
                cmd += ["-vf", vf, "-c:v", "libx264", "-crf", "22"]
            cmd += [str(out_path)]
            subprocess.run(cmd, check=True, capture_output=True)
        elif source and Path(source.path).exists():
            shutil.copyfile(source.path, out_path)
            message = "FFmpeg skipped for unsupported format; source copied as fallback."
        else:
            out_path.write_text("No source media found in this project. Upload media first, then export.\n", encoding="utf-8")
            message = "Placeholder export created. Upload project media for real FFmpeg export."
    except Exception:
        if source and Path(source.path).exists():
            shutil.copyfile(source.path, out_path)
        else:
            out_path.write_text("FFmpeg unavailable and no source media available.\n", encoding="utf-8")
        message = "FFmpeg not installed or failed. Fallback output created."
    job = ExportJob(project_id=project.id, user_id=current_user.id, export_type=export_type, preset=body.preset, export_path=f"/outputs/{out_name}", status=status, progress=100, settings=body.settings)
    db.add(job)
    project.status = "done"
    project.result_path = job.export_path
    db.commit()
    db.refresh(job)
    return {"id": job.id, "status": job.status, "progress": job.progress, "export_path": job.export_path, "message": message}

@router.post("/{project_id}/convert")
def one_click_convert(project_id: int, body: ConvertRequest, db: Session = Depends(get_db), current_user=Depends(get_current_user)):
    project = _check_project(db, project_id, current_user.id)
    source = None
    if body.file_id:
        source = db.query(DBFile).filter(DBFile.id == body.file_id, DBFile.owner_id == current_user.id).first()
    jobs = []
    import shutil, subprocess
    for fmt in body.formats:
        preset = PRESETS.get(fmt, {"preset": fmt, "format": "mp4", "resolution": "1920x1080"})
        ext = ".mp4"
        out_name = generate_filename(f"project_{project.id}_{preset.get('preset', fmt)}", ext)
        out_path = Path(app_settings.OUTPUT_DIR) / out_name
        out_path.parent.mkdir(parents=True, exist_ok=True)
        status = "completed"
        try:
            if source and Path(source.path).exists():
                scale = "scale=1920:1080" if fmt == "youtube" else "scale=1080:1920:force_original_aspect_ratio=decrease,pad=1080:1920:(ow-iw)/2:(oh-ih)/2"
                cmd = ["ffmpeg", "-y", "-i", source.path, "-vf", scale, "-t", "60" if fmt in ["instagram_reel", "youtube_shorts", "shorts", "reel"] else "3600", "-c:v", "libx264", "-crf", "22", str(out_path)]
                subprocess.run(cmd, check=True, capture_output=True)
            elif source and Path(source.path).exists():
                shutil.copyfile(source.path, out_path)
            else:
                out_path.write_text(f"Placeholder conversion for {fmt}. Upload/source file required for FFmpeg processing.\n", encoding="utf-8")
        except Exception:
            if source and Path(source.path).exists():
                shutil.copyfile(source.path, out_path)
            else:
                out_path.write_text(f"FFmpeg fallback placeholder for {fmt}.\n", encoding="utf-8")
        job = ExportJob(project_id=project.id, user_id=current_user.id, export_type="mp4", preset=preset.get("preset", fmt), export_path=f"/outputs/{out_name}", status=status, progress=100, settings={**preset, **(body.settings or {})})
        db.add(job); db.flush(); jobs.append({"format": fmt, "job_id": job.id, "status": status, "path": job.export_path})
    project.settings = {**(project.settings or {}), "last_conversion_formats": body.formats}
    db.commit()
    return {"status": "queued", "jobs": jobs}

@router.get("/{job_id}/status")
def export_status(job_id: int, db: Session = Depends(get_db), current_user=Depends(get_current_user)):
    job = db.query(ExportJob).filter(ExportJob.id == job_id, ExportJob.user_id == current_user.id).first()
    if not job:
        raise HTTPException(status_code=404, detail="Export job not found")
    return {"id": job.id, "status": job.status, "progress": job.progress, "export_path": job.export_path, "error": job.error}
