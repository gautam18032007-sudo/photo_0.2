from datetime import datetime
from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, Text, JSON, Float
from sqlalchemy.orm import relationship
from database.db import Base


class TimelineTrack(Base):
    __tablename__ = "timeline_tracks"

    id = Column(Integer, primary_key=True)
    project_id = Column(Integer, ForeignKey("projects.id"), index=True, nullable=False)
    track_type = Column(String, default="video")
    layer_order = Column(Integer, default=0)
    start_time = Column(Float, default=0.0)
    end_time = Column(Float, default=0.0)
    clip_id = Column(Integer, ForeignKey("files.id"), nullable=True)
    effects = Column(JSON, default=dict)
    keyframes = Column(JSON, default=list)
    locked = Column(Integer, default=0)
    muted = Column(Integer, default=0)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)


class AIHistory(Base):
    __tablename__ = "ai_history"

    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, ForeignKey("users.id"), index=True, nullable=False)
    project_id = Column(Integer, ForeignKey("projects.id"), nullable=True)
    command = Column(Text, nullable=False)
    action = Column(String, default="general")
    result = Column(JSON, default=dict)
    created_at = Column(DateTime, default=datetime.utcnow)


class ExportJob(Base):
    __tablename__ = "exports"

    id = Column(Integer, primary_key=True)
    project_id = Column(Integer, ForeignKey("projects.id"), index=True, nullable=False)
    user_id = Column(Integer, ForeignKey("users.id"), index=True, nullable=False)
    export_type = Column(String, default="mp4")
    preset = Column(String, default="custom")
    export_path = Column(String, nullable=True)
    status = Column(String, default="queued")
    progress = Column(Integer, default=0)
    settings = Column(JSON, default=dict)
    error = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)


class Template(Base):
    __tablename__ = "templates"

    id = Column(Integer, primary_key=True)
    owner_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    template_name = Column(String, nullable=False)
    template_type = Column(String, default="video")
    settings_json = Column(JSON, default=dict)
    created_at = Column(DateTime, default=datetime.utcnow)


class AIMemory(Base):
    __tablename__ = "ai_memory"

    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, ForeignKey("users.id"), index=True, nullable=False)
    project_id = Column(Integer, ForeignKey("projects.id"), nullable=True)
    preferences = Column(JSON, default=dict)
    style_profile = Column(JSON, default=dict)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)


class CollaborationPresence(Base):
    __tablename__ = "collaboration_presence"

    id = Column(Integer, primary_key=True)
    project_id = Column(Integer, ForeignKey("projects.id"), index=True, nullable=False)
    user_id = Column(Integer, ForeignKey("users.id"), index=True, nullable=False)
    cursor = Column(JSON, default=dict)
    status = Column(String, default="online")
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
