from pydantic import BaseModel
from typing import Optional, Dict, Any, List
from datetime import datetime

class ProjectBase(BaseModel):
    name: Optional[str] = "Untitled Project"
    project_type: Optional[str] = "image"
    mode: Optional[str] = "manual"

class ProjectCreate(ProjectBase):
    pass

class ProjectResponse(ProjectBase):
    id: int
    status: str
    settings: Optional[Dict[str, Any]] = {}
    result_path: Optional[str] = None
    created_at: datetime
    updated_at: datetime
    
    class Config:
        from_attributes = True

class FileItem(BaseModel):
    id: int
    name: str
    type: str
