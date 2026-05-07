from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, Integer as DBInt
from sqlalchemy.orm import relationship
from database.db import Base
from datetime import datetime

class File(Base):
    __tablename__ = "files"
    
    id = Column(Integer, primary_key=True, index=True)
    filename = Column(String, nullable=False)
    original_name = Column(String, nullable=False)
    path = Column(String, nullable=False)
    file_type = Column(String, nullable=False)  # image | video | audio
    size = Column(DBInt, default=0)
    
    project_id = Column(Integer, ForeignKey("projects.id"), nullable=True)
    owner_id = Column(Integer, ForeignKey("users.id"))
    created_at = Column(DateTime, default=datetime.utcnow)
    
    project = relationship("Project", back_populates="files")
    owner = relationship("User", back_populates="files")
