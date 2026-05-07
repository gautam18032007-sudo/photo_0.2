from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, JSON
from sqlalchemy.orm import relationship
from database.db import Base
from datetime import datetime

class Project(Base):
    __tablename__ = "projects"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, default="Untitled Project")
    project_type = Column(String, default="image")  # image | video | audio
    mode = Column(String, default="manual")  # manual | ai
    status = Column(String, default="draft")  # draft | processing | done | error
    settings = Column(JSON, default=dict)
    result_path = Column(String, nullable=True)
    
    owner_id = Column(Integer, ForeignKey("users.id"))
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    owner = relationship("User", back_populates="projects")
    files = relationship("File", back_populates="project", cascade="all, delete-orphan", lazy="selectin")
