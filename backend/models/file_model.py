from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, Integer as DBInt
from sqlalchemy.orm import relationship
from database.db import Base
from datetime import datetime

class File(Base):
    __tablename__ = "files"
    id = Column(Integer, primary_key=True)
    filename = Column(String)
    original_name = Column(String)
    path = Column(String)
    file_type = Column(String)  # image, video, audio
    size = Column(DBInt, default=0)
    project_id = Column(Integer, ForeignKey("projects.id"), nullable=True)
    owner_id = Column(Integer, ForeignKey("users.id"))
    created_at = Column(DateTime, default=datetime.utcnow)
    
    project = relationship("Project", back_populates="files")
    owner = relationship("User", back_populates="files")
