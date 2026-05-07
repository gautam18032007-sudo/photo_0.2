from fastapi import APIRouter, UploadFile, File, Form, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from database.db import get_db
from models.project import Project
from models.file import File as DBFile
from utils.storage import save_file, output_path, get_url, generate_uuid_filename
from utils.jwt_handler import get_current_user
from services.instruction_parser import parse_instruction
import os

router = APIRouter(tags=["editor"])

@router.post("/editor/image/enhance")
async def enhance_image_endpoint(
    file: UploadFile = File(...),
    db: AsyncSession = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    from services.ai_image import enhance_image
    tmp_name = generate_uuid_filename(file.filename)
    tmp_path = save_file(file, tmp_name, subdir="temp")
    out = output_path(generate_uuid_filename("enhanced.png"))
    result = enhance_image(tmp_path, out)
    if os.path.exists(tmp_path):
        os.remove(tmp_path)
    return {"status": "done", "output_path": result, "url": get_url(result)}

@router.post("/editor/image/remove-bg")
async def remove_bg_endpoint(
    file: UploadFile = File(...),
    db: AsyncSession = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    from services.ai_image import remove_background
    tmp_name = generate_uuid_filename(file.filename)
    tmp_path = save_file(file, tmp_name, subdir="temp")
    out = output_path(generate_uuid_filename("nobg.png"))
    result = remove_background(tmp_path, out)
    if os.path.exists(tmp_path):
        os.remove(tmp_path)
    return {"status": "done", "output_path": result, "url": get_url(result)}

@router.post("/editor/video/process")
async def video_process_endpoint(
    file: UploadFile = File(...),
    effect: str = Form("enhance"),
    db: AsyncSession = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    from services.ai_video import process_video
    tmp_name = generate_uuid_filename(file.filename)
    tmp_path = save_file(file, tmp_name, subdir="temp")
    out = output_path(generate_uuid_filename("processed.mp4"))
    result = process_video(tmp_path, out)
    if os.path.exists(tmp_path):
        os.remove(tmp_path)
    return {"status": "done", "output_path": result, "url": get_url(result)}

@router.post("/editor/audio/enhance")
async def audio_enhance_endpoint(
    file: UploadFile = File(...),
    noise_reduction: float = Form(0.75),
    db: AsyncSession = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    from services.ai_audio import enhance_audio
    tmp_name = generate_uuid_filename(file.filename)
    tmp_path = save_file(file, tmp_name, subdir="temp")
    out = output_path(generate_uuid_filename("enhanced.wav"))
    result = enhance_audio(tmp_path, out)
    if os.path.exists(tmp_path):
        os.remove(tmp_path)
    return {"status": "done", "output_path": result, "url": get_url(result)}

@router.post("/editor/instruct")
async def instruct_endpoint(
    instruction: str = Form(...),
    project_id: int = Form(None),
    db: AsyncSession = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    parsed = parse_instruction(instruction)
    if project_id:
        result = await db.execute(select(Project).where(Project.id == project_id, Project.owner_id == current_user["user_id"]))
        project = result.scalar_one_or_none()
        if project:
            project.status = "processing"
            await db.commit()
    return {"status": "parsed", "instruction": instruction, "parsed_action": parsed.get("action", "unknown"), "project_id": project_id}

@router.post("/projects")
async def create_project(
    name: str = Form("Untitled Project"),
    project_type: str = Form("image"),
    mode: str = Form("manual"),
    db: AsyncSession = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    project = Project(name=name, project_type=project_type, mode=mode, owner_id=current_user["user_id"])
    db.add(project)
    await db.commit()
    await db.refresh(project)
    return {"id": project.id, "name": project.name, "type": project.project_type, "mode": project.mode, "status": project.status, "created_at": project.created_at}

@router.get("/projects")
async def list_projects(skip: int = 0, limit: int = 20, db: AsyncSession = Depends(get_db), current_user: dict = Depends(get_current_user)):
    result = await db.execute(
        select(Project).where(Project.owner_id == current_user["user_id"]).order_by(Project.created_at.desc()).offset(skip).limit(limit)
    )
    projects = result.scalars().all()
    return [{"id": p.id, "name": p.name, "type": p.project_type, "mode": p.mode, "status": p.status, "created_at": p.created_at} for p in projects]

@router.get("/projects/{project_id}")
async def get_project(project_id: int, db: AsyncSession = Depends(get_db), current_user: dict = Depends(get_current_user)):
    result = await db.execute(select(Project).where(Project.id == project_id, Project.owner_id == current_user["user_id"]))
    p = result.scalar_one_or_none()
    if not p:
        raise HTTPException(status_code=404, detail="Project not found")
    return {
        "id": p.id, "name": p.name, "type": p.project_type, "mode": p.mode,
        "status": p.status, "settings": p.settings,
        "files": [{"id": f.id, "name": f.original_name, "type": f.file_type} for f in p.files],
        "created_at": p.created_at
    }

@router.delete("/projects/{project_id}")
async def delete_project(project_id: int, db: AsyncSession = Depends(get_db), current_user: dict = Depends(get_current_user)):
    result = await db.execute(select(Project).where(Project.id == project_id, Project.owner_id == current_user["user_id"]))
    p = result.scalar_one_or_none()
    if not p:
        raise HTTPException(status_code=404, detail="Project not found")
    await db.delete(p)
    await db.commit()
    return {"message": "Project deleted"}
