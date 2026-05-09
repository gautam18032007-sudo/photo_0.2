from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional, Dict, Any

from database.db import get_db
from models.project_model import Project
from models.file_model import File
from utils.jwt_handler import get_current_user

router = APIRouter()

class ProjectCreate(BaseModel):
    name: str = "Untitled Project"
    project_type: str = "image"
    mode: str = "manual"
    settings: Optional[Dict[str, Any]] = None

class ProjectUpdate(BaseModel):
    name: Optional[str] = None
    mode: Optional[str] = None
    status: Optional[str] = None
    settings: Optional[Dict[str, Any]] = None
    result_path: Optional[str] = None


def serialize_project(project: Project):
    return {
        "id": project.id,
        "name": project.name,
        "project_type": project.project_type,
        "mode": project.mode,
        "status": project.status,
        "settings": project.settings or {},
        "result_path": project.result_path,
        "created_at": project.created_at,
        "updated_at": project.updated_at,
        "files": [
            {
                "id": f.id,
                "filename": f.filename,
                "original_name": f.original_name,
                "file_type": f.file_type,
                "file_size": f.size,
                "file_path": f"/files/{f.filename}",
            }
            for f in project.files
        ],
    }

@router.post("", status_code=status.HTTP_201_CREATED)
@router.post("/", status_code=status.HTTP_201_CREATED)
def create_project(data: ProjectCreate, db: Session = Depends(get_db), current_user=Depends(get_current_user)):
    project = Project(
        name=data.name,
        project_type=data.project_type,
        mode=data.mode,
        settings=data.settings or {},
        owner_id=current_user.id,
        status="draft",
    )
    db.add(project)
    db.commit()
    db.refresh(project)
    return serialize_project(project)

@router.get("")
@router.get("/")
def list_projects(skip: int = 0, limit: int = 50, db: Session = Depends(get_db), current_user=Depends(get_current_user)):
    projects = db.query(Project).filter(Project.owner_id == current_user.id).order_by(Project.updated_at.desc()).offset(skip).limit(limit).all()
    return {"total": len(projects), "projects": [serialize_project(p) for p in projects]}

@router.get("/{project_id}")
def get_project(project_id: int, db: Session = Depends(get_db), current_user=Depends(get_current_user)):
    project = db.query(Project).filter(Project.id == project_id, Project.owner_id == current_user.id).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    return serialize_project(project)

@router.patch("/{project_id}")
def update_project(project_id: int, data: ProjectUpdate, db: Session = Depends(get_db), current_user=Depends(get_current_user)):
    project = db.query(Project).filter(Project.id == project_id, Project.owner_id == current_user.id).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    for field, value in data.model_dump(exclude_unset=True).items():
        setattr(project, field, value)
    project.updated_at = datetime.utcnow()
    db.commit()
    db.refresh(project)
    return serialize_project(project)

@router.post("/{project_id}/attach-file/{file_id}")
def attach_file(project_id: int, file_id: int, db: Session = Depends(get_db), current_user=Depends(get_current_user)):
    project = db.query(Project).filter(Project.id == project_id, Project.owner_id == current_user.id).first()
    db_file = db.query(File).filter(File.id == file_id, File.owner_id == current_user.id).first()
    if not project or not db_file:
        raise HTTPException(status_code=404, detail="Project or file not found")
    db_file.project_id = project.id
    project.updated_at = datetime.utcnow()
    db.commit()
    return {"message": "File attached", "project": serialize_project(project)}

@router.delete("/{project_id}", status_code=status.HTTP_200_OK)
def delete_project(project_id: int, db: Session = Depends(get_db), current_user=Depends(get_current_user)):
    project = db.query(Project).filter(Project.id == project_id, Project.owner_id == current_user.id).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    db.delete(project)
    db.commit()
    return {"message": "Project deleted"}
