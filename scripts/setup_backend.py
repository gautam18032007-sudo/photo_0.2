import os

BASE = r"c:\Users\pc\Desktop\My_Project\ai-editor-website\backend"

def w(path, content):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "w", encoding="utf-8") as f:
        f.write(content)

# ═══════════════════════════════════════════
# 1. .env
# ═══════════════════════════════════════════
w(os.path.join(BASE, ".env"), """# Database - PostgreSQL preferred, SQLite fallback for local dev
DATABASE_URL=postgresql+asyncpg://postgres:postgres@localhost:5432/ai_editor
# Fallback for local testing:
# DATABASE_URL=sqlite+aiosqlite:///./app.db

SECRET_KEY=ai_editor_super_secret_key_change_in_production_2026
DEBUG=true
APP_NAME=AI Editor Studio
APP_VERSION=2.0.0

# JWT
JWT_ALGORITHM=HS256
JWT_ACCESS_EXPIRE_MINUTES=60
JWT_REFRESH_EXPIRE_DAYS=7

# Redis / Celery
REDIS_URL=redis://localhost:6379/0
CELERY_RESULT_EXPIRES=3600

# Storage
UPLOAD_MAX_SIZE_MB=500
TEMP_RETENTION_MINUTES=60
OUTPUT_RETENTION_HOURS=168

# AWS S3 (optional)
AWS_ACCESS_KEY_ID=
AWS_SECRET_ACCESS_KEY=
AWS_REGION=us-east-1
S3_BUCKET_NAME=
USE_S3=false
""")

# ═══════════════════════════════════════════
# 2. config/settings.py
# ═══════════════════════════════════════════
w(os.path.join(BASE, "config", "settings.py"), """import os
from dotenv import load_dotenv
from functools import lru_cache

load_dotenv()

class Settings:
    APP_NAME: str = os.getenv("APP_NAME", "AI Editor Studio")
    APP_VERSION: str = os.getenv("APP_VERSION", "2.0.0")
    SECRET_KEY: str = os.getenv("SECRET_KEY", "fallback_secret")
    DATABASE_URL: str = os.getenv("DATABASE_URL", "sqlite+aiosqlite:///./app.db")
    DEBUG: bool = os.getenv("DEBUG", "false").lower() == "true"
    
    JWT_ALGORITHM: str = os.getenv("JWT_ALGORITHM", "HS256")
    JWT_ACCESS_EXPIRE_MINUTES: int = int(os.getenv("JWT_ACCESS_EXPIRE_MINUTES", "60"))
    JWT_REFRESH_EXPIRE_DAYS: int = int(os.getenv("JWT_REFRESH_EXPIRE_DAYS", "7"))
    
    REDIS_URL: str = os.getenv("REDIS_URL", "redis://localhost:6379/0")
    CELERY_RESULT_EXPIRES: int = int(os.getenv("CELERY_RESULT_EXPIRES", "3600"))
    
    UPLOAD_MAX_SIZE_MB: int = int(os.getenv("UPLOAD_MAX_SIZE_MB", "500"))
    TEMP_RETENTION_MINUTES: int = int(os.getenv("TEMP_RETENTION_MINUTES", "60"))
    OUTPUT_RETENTION_HOURS: int = int(os.getenv("OUTPUT_RETENTION_HOURS", "168"))
    
    AWS_ACCESS_KEY_ID: str = os.getenv("AWS_ACCESS_KEY_ID", "")
    AWS_SECRET_ACCESS_KEY: str = os.getenv("AWS_SECRET_ACCESS_KEY", "")
    AWS_REGION: str = os.getenv("AWS_REGION", "us-east-1")
    S3_BUCKET_NAME: str = os.getenv("S3_BUCKET_NAME", "")
    USE_S3: bool = os.getenv("USE_S3", "false").lower() == "true"

@lru_cache()
def get_settings():
    return Settings()

settings = get_settings()
""")

# ═══════════════════════════════════════════
# 3. database/db.py — Async SQLAlchemy
# ═══════════════════════════════════════════
w(os.path.join(BASE, "database", "db.py"), """from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession, async_sessionmaker
from sqlalchemy.orm import declarative_base
from config.settings import settings

engine = create_async_engine(settings.DATABASE_URL, echo=settings.DEBUG, future=True)
SessionLocal = async_sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)
Base = declarative_base()

async def get_db():
    async with SessionLocal() as session:
        try:
            yield session
        finally:
            await session.close()

async def init_db():
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
""")

# ═══════════════════════════════════════════
# 4. models/__init__.py
# ═══════════════════════════════════════════
w(os.path.join(BASE, "models", "__init__.py"), """from models.user import User
from models.project import Project
from models.file import File
""")

# ═══════════════════════════════════════════
# 5. models/user.py
# ═══════════════════════════════════════════
w(os.path.join(BASE, "models", "user.py"), """from sqlalchemy import Column, Integer, String, DateTime, Boolean
from sqlalchemy.orm import relationship
from database.db import Base
from datetime import datetime

class User(Base):
    __tablename__ = "users"
    
    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True, nullable=False)
    password = Column(String, nullable=False)
    full_name = Column(String, default="")
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    projects = relationship("Project", back_populates="owner", cascade="all, delete-orphan", lazy="selectin")
    files = relationship("File", back_populates="owner", cascade="all, delete-orphan", lazy="selectin")
""")

# ═══════════════════════════════════════════
# 6. models/project.py
# ═══════════════════════════════════════════
w(os.path.join(BASE, "models", "project.py"), """from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, JSON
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
""")

# ═══════════════════════════════════════════
# 7. models/file.py
# ═══════════════════════════════════════════
w(os.path.join(BASE, "models", "file.py"), """from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, Integer as DBInt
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
""")

# ═══════════════════════════════════════════
# 8. schemas/user.py
# ═══════════════════════════════════════════
w(os.path.join(BASE, "schemas", "user.py"), """from pydantic import BaseModel, EmailStr
from typing import Optional
from datetime import datetime

class UserBase(BaseModel):
    email: EmailStr
    full_name: Optional[str] = ""

class UserCreate(UserBase):
    password: str

class UserResponse(UserBase):
    id: int
    is_active: bool
    created_at: datetime
    
    class Config:
        from_attributes = True

class TokenResponse(BaseModel):
    token: str
    refresh_token: str
    user: UserResponse
""")

# ═══════════════════════════════════════════
# 9. schemas/project.py
# ═══════════════════════════════════════════
w(os.path.join(BASE, "schemas", "project.py"), """from pydantic import BaseModel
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
""")

# ═══════════════════════════════════════════
# 10. utils/security.py
# ═══════════════════════════════════════════
w(os.path.join(BASE, "utils", "security.py"), """import bcrypt

def hash_password(password: str) -> str:
    # bcrypt internally handles salt generation
    return bcrypt.hashpw(password.encode(), bcrypt.gensalt(rounds=12)).decode()

def verify_password(password: str, hashed: str) -> bool:
    return bcrypt.checkpw(password.encode(), hashed.encode())
""")

# ═══════════════════════════════════════════
# 11. utils/jwt_handler.py
# ═══════════════════════════════════════════
w(os.path.join(BASE, "utils", "jwt_handler.py"), """from datetime import datetime, timedelta
from jose import jwt, JWTError
from fastapi import HTTPException, Depends, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from config.settings import settings

security = HTTPBearer()

def create_token(data: dict, token_type: str = "access") -> str:
    to_encode = data.copy()
    if token_type == "access":
        expire = datetime.utcnow() + timedelta(minutes=settings.JWT_ACCESS_EXPIRE_MINUTES)
    else:
        expire = datetime.utcnow() + timedelta(days=settings.JWT_REFRESH_EXPIRE_DAYS)
    to_encode.update({"exp": expire, "type": token_type})
    return jwt.encode(to_encode, settings.SECRET_KEY, algorithm=settings.JWT_ALGORITHM)

def verify_token(token: str) -> dict:
    try:
        payload = jwt.decode(token, settings.SECRET_KEY, algorithms=[settings.JWT_ALGORITHM])
        if payload.get("type") != "access":
            raise HTTPException(status_code=401, detail="Invalid token type")
        user_id = payload.get("user_id")
        if user_id is None:
            raise HTTPException(status_code=401, detail="Invalid token payload")
        return {"user_id": int(user_id)}
    except JWTError:
        raise HTTPException(status_code=401, detail="Invalid or expired token")

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)) -> dict:
    return verify_token(credentials.credentials)
""")

# ═══════════════════════════════════════════
# 12. utils/storage.py
# ═══════════════════════════════════════════
w(os.path.join(BASE, "utils", "storage.py"), """import os
import uuid
import time
import threading
from config.settings import settings

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
STORAGE_DIR = os.path.join(BASE_DIR, "..", "storage")

def ensure_dir(path: str) -> str:
    os.makedirs(path, exist_ok=True)
    return path

def generate_uuid_filename(original_name: str) -> str:
    ext = os.path.splitext(original_name)[1].lower()
    return f"{uuid.uuid4().hex}{ext}"

def clean_temp_files():
    temp_dir = os.path.join(STORAGE_DIR, "temp")
    if not os.path.exists(temp_dir):
        return
    cutoff = time.time() - (settings.TEMP_RETENTION_MINUTES * 60)
    for f in os.listdir(temp_dir):
        fp = os.path.join(temp_dir, f)
        try:
            if os.path.isfile(fp) and os.path.getmtime(fp) < cutoff:
                os.remove(fp)
        except Exception:
            pass

def save_file(file, filename: str = None, subdir: str = "uploads") -> str:
    if filename is None:
        filename = generate_uuid_filename(file.filename)
    
    dir_path = ensure_dir(os.path.join(STORAGE_DIR, subdir))
    path = os.path.join(dir_path, filename)
    
    with open(path, "wb") as f:
        f.write(file.file.read())
    
    if subdir == "temp":
        threading.Thread(target=clean_temp_files, daemon=True).start()
    
    return path

def output_path(filename: str = None) -> str:
    if filename is None:
        filename = f"{uuid.uuid4().hex}.png"
    dir_path = ensure_dir(os.path.join(STORAGE_DIR, "outputs"))
    return os.path.join(dir_path, filename)

def get_url(file_path: str) -> str:
    rel = file_path.replace(STORAGE_DIR, "").replace("\\\\", "/").replace("\\", "/")
    if rel.startswith("/"):
        rel = rel[1:]
    return f"/files/{rel}"

def delete_file(file_path: str) -> bool:
    try:
        if os.path.exists(file_path):
            os.remove(file_path)
        return True
    except Exception:
        return False
""")

print("Backend base files written.")
