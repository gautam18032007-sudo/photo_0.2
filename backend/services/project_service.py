from datetime import datetime
from sqlalchemy.orm import Session
from fastapi import HTTPException

from models.project_model import Project


def create_project(db: Session, user_id: int, name: str, project_type: str = "image", mode: str = "manual", settings: dict | None = None) -> Project:
    project = Project(
        owner_id=user_id,
        name=name,
        project_type=project_type,
        mode=mode,
        settings=settings or {},
        status="draft",
    )
    db.add(project)
    db.commit()
    db.refresh(project)
    return project


def get_project(db: Session, project_id: int, user_id: int) -> Project:
    project = db.query(Project).filter(Project.id == project_id, Project.owner_id == user_id).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    return project


def list_projects(db: Session, user_id: int, skip: int = 0, limit: int = 50) -> list[Project]:
    return db.query(Project).filter(Project.owner_id == user_id).order_by(Project.updated_at.desc()).offset(skip).limit(limit).all()


def update_project_status(db: Session, project_id: int, status: str, result_path: str | None = None):
    project = db.query(Project).filter(Project.id == project_id).first()
    if project:
        project.status = status
        project.updated_at = datetime.utcnow()
        if result_path:
            project.result_path = result_path
        db.commit()
        db.refresh(project)
    return project


def delete_project(db: Session, project_id: int, user_id: int):
    project = get_project(db, project_id, user_id)
    db.delete(project)
    db.commit()
