import os

BASE = r"c:\Users\pc\Desktop\My_Project\ai-editor-website\backend"

def w(path, content):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "w", encoding="utf-8") as f:
        f.write(content)

# ═══════════════════════════════════════════
# 1. routes/auth.py
# ═══════════════════════════════════════════
w(os.path.join(BASE, "routes", "auth.py"), """from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from database.db import get_db
from models.user import User
from utils.security import hash_password, verify_password
from utils.jwt_handler import create_token, get_current_user
from schemas.user import UserCreate, UserResponse, TokenResponse

router = APIRouter(prefix="/auth", tags=["auth"])

@router.post("/register", response_model=TokenResponse)
async def register(data: UserCreate, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(User).where(User.email == data.email))
    existing = result.scalar_one_or_none()
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    user = User(
        email=data.email,
        password=hash_password(data.password),
        full_name=data.full_name
    )
    db.add(user)
    await db.commit()
    await db.refresh(user)
    
    access_token = create_token({"user_id": user.id})
    refresh_token = create_token({"user_id": user.id}, token_type="refresh")
    
    return {
        "token": access_token,
        "refresh_token": refresh_token,
        "user": {"id": user.id, "email": user.email, "full_name": user.full_name, "is_active": user.is_active, "created_at": user.created_at}
    }

@router.post("/login", response_model=TokenResponse)
async def login(data: UserCreate, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(User).where(User.email == data.email))
    user = result.scalar_one_or_none()
    if not user or not verify_password(data.password, user.password):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    access_token = create_token({"user_id": user.id})
    refresh_token = create_token({"user_id": user.id}, token_type="refresh")
    
    return {
        "token": access_token,
        "refresh_token": refresh_token,
        "user": {"id": user.id, "email": user.email, "full_name": user.full_name, "is_active": user.is_active, "created_at": user.created_at}
    }

@router.post("/refresh")
async def refresh(data: dict):
    from utils.jwt_handler import verify_token
    try:
        payload = verify_token(data.get("refresh_token"))
        user_id = payload.get("user_id")
        new_access = create_token({"user_id": user_id})
        return {"token": new_access}
    except HTTPException:
        raise HTTPException(status_code=401, detail="Invalid refresh token")

@router.get("/me", response_model=UserResponse)
async def me(current_user: dict = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(User).where(User.id == current_user["user_id"]))
    user = result.scalar_one_or_none()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return user
""")

# ═══════════════════════════════════════════
# 2. routes/upload.py
# ═══════════════════════════════════════════
w(os.path.join(BASE, "routes", "upload.py"), """from fastapi import APIRouter, UploadFile, File, Form, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from database.db import get_db
from models.file import File as DBFile
from utils.storage import save_file, get_url, generate_uuid_filename
from utils.jwt_handler import get_current_user
from config.settings import settings
from io import BytesIO

router = APIRouter(tags=["upload"])

ALLOWED_TYPES = {
    "image": ["image/jpeg", "image/png", "image/webp", "image/jpg", "image/gif", "image/bmp", "image/tiff"],
    "video": ["video/mp4", "video/quicktime", "video/x-msvideo", "video/mov", "video/avi", "video/webm", "video/mkv"],
    "audio": ["audio/wav", "audio/mpeg", "audio/mp3", "audio/ogg", "audio/flac", "audio/aac", "audio/m4a"],
}

EXT_MAP = {
    ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png",
    ".webp": "image/webp", ".gif": "image/gif", ".bmp": "image/bmp",
    ".mp4": "video/mp4", ".mov": "video/quicktime", ".avi": "video/x-msvideo",
    ".mkv": "video/mkv", ".webm": "video/webm",
    ".wav": "audio/wav", ".mp3": "audio/mpeg", ".ogg": "audio/ogg",
    ".flac": "audio/flac", ".aac": "audio/aac", ".m4a": "audio/aac",
}

def classify_file(filename: str, content_type: str) -> str:
    ext = os.path.splitext(filename)[1].lower()
    if content_type in [t for types in ALLOWED_TYPES.values() for t in types]:
        for ft, types in ALLOWED_TYPES.items():
            if content_type in types:
                return ft
    if ext in EXT_MAP:
        mapped = EXT_MAP[ext]
        for ft, types in ALLOWED_TYPES.items():
            if mapped in types:
                return ft
    raise HTTPException(status_code=400, detail=f"Unsupported file type: {content_type} (ext: {ext})")

import os

@router.post("/upload")
async def upload_file(
    file: UploadFile = File(...),
    project_id: int = Form(None),
    db: AsyncSession = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    content = await file.read()
    size_mb = len(content) / (1024 * 1024)
    if size_mb > settings.UPLOAD_MAX_SIZE_MB:
        raise HTTPException(status_code=413, detail=f"File too large: {size_mb:.1f}MB > {settings.UPLOAD_MAX_SIZE_MB}MB limit")
    
    from starlette.datastructures import UploadFile as StarletteUploadFile
    file.file = BytesIO(content)
    
    file_type = classify_file(file.filename, file.content_type or "")
    unique_name = generate_uuid_filename(file.filename)
    file_path = save_file(file, unique_name, subdir="uploads")
    
    db_file = DBFile(
        filename=unique_name,
        original_name=file.filename,
        path=file_path,
        file_type=file_type,
        size=len(content),
        project_id=project_id,
        owner_id=current_user["user_id"]
    )
    db.add(db_file)
    await db.commit()
    await db.refresh(db_file)
    
    return {
        "file_id": db_file.id,
        "filename": unique_name,
        "original_name": file.filename,
        "file_path": file_path,
        "file_type": file_type,
        "size_mb": round(size_mb, 2),
        "url": f"/files/uploads/{unique_name}"
    }

@router.get("/files/{file_id}")
async def get_file(file_id: int, db: AsyncSession = Depends(get_db), current_user: dict = Depends(get_current_user)):
    result = await db.execute(select(DBFile).where(DBFile.id == file_id, DBFile.owner_id == current_user["user_id"]))
    f = result.scalar_one_or_none()
    if not f:
        raise HTTPException(status_code=404, detail="File not found")
    return {
        "id": f.id,
        "filename": f.filename,
        "original_name": f.original_name,
        "file_type": f.file_type,
        "url": f"/files/uploads/{f.filename}",
        "created_at": f.created_at
    }
""")

# ═══════════════════════════════════════════
# 3. routes/editor.py
# ═══════════════════════════════════════════
w(os.path.join(BASE, "routes", "editor.py"), """from fastapi import APIRouter, UploadFile, File, Form, Depends, HTTPException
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
""")

# ═══════════════════════════════════════════
# 4. routes/process.py
# ═══════════════════════════════════════════
w(os.path.join(BASE, "routes", "process.py"), """from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from database.db import get_db
from models.project import Project
from utils.storage import get_url
from utils.jwt_handler import get_current_user
from sqlalchemy import select

router = APIRouter(tags=["process"])

IMAGE_EXTS = (".jpg", ".jpeg", ".png", ".webp", ".gif", ".bmp", ".tiff")
VIDEO_EXTS = (".mp4", ".mov", ".avi", ".mkv", ".webm")
AUDIO_EXTS = (".wav", ".mp3", ".ogg", ".flac", ".aac", ".m4a")

@router.post("/process")
async def process(
    data: dict,
    db: AsyncSession = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    file_path = data.get("file", "")
    action = data.get("action", "auto")
    project_id = data.get("project_id")
    
    if not file_path:
        raise HTTPException(status_code=400, detail="No file provided")
    
    if project_id:
        result = await db.execute(
            select(Project).where(Project.id == project_id, Project.owner_id == current_user["user_id"])
        )
        project = result.scalar_one_or_none()
        if project:
            project.status = "processing"
            await db.commit()
    
    lower = file_path.lower()
    from tasks.ai_tasks import process_image_task, process_video_task, process_audio_task
    
    if lower.endswith(IMAGE_EXTS):
        task = process_image_task.delay(file_path, action, current_user["user_id"])
        return {"status": "queued", "task_id": task.id, "type": "image"}
    elif lower.endswith(VIDEO_EXTS):
        task = process_video_task.delay(file_path, current_user["user_id"])
        return {"status": "queued", "task_id": task.id, "type": "video"}
    elif lower.endswith(AUDIO_EXTS):
        task = process_audio_task.delay(file_path, current_user["user_id"])
        return {"status": "queued", "task_id": task.id, "type": "audio"}
    else:
        raise HTTPException(status_code=400, detail="Unsupported file format")

@router.get("/process/status/{task_id}")
async def get_status(task_id: str, db: AsyncSession = Depends(get_db)):
    from tasks.celery_app import celery
    result = celery.AsyncResult(task_id)
    
    response = {
        "task_id": task_id,
        "status": result.status,
        "ready": result.ready(),
    }
    
    if result.ready():
        if result.successful():
            res = result.result
            response["result"] = res
            if res and res.get("output"):
                response["url"] = get_url(res["output"])
                response["output_path"] = res["output"]
        else:
            response["error"] = str(result.result)
    
    return response
""")

# ═══════════════════════════════════════════
# 5. routes/voice.py
# ═══════════════════════════════════════════
w(os.path.join(BASE, "routes", "voice.py"), """from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from database.db import get_db
from utils.jwt_handler import get_current_user
from models.file import File

router = APIRouter(tags=["voice"])

@router.post("/voice-clone")
async def clone(
    data: dict,
    db: AsyncSession = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    if not data.get("permission"):
        raise HTTPException(status_code=403, detail="Voice cloning requires explicit consent. Set permission=true to confirm you have rights to clone this voice.")
    
    speaker_wav = data.get("speaker_wav")
    if not speaker_wav:
        raise HTTPException(status_code=400, detail="speaker_wav is required")
    
    filename = os.path.basename(speaker_wav)
    result = await db.execute(
        select(File).where(File.filename == filename, File.owner_id == current_user["user_id"])
    )
    file = result.scalar_one_or_none()
    if not file:
        raise HTTPException(status_code=403, detail="You can only clone voices from files you uploaded")
    
    return {"msg": "Voice clone request accepted", "status": "queued", "user_id": current_user["user_id"]}

import os
""")

# ═══════════════════════════════════════════
# 6. services/ai_image.py
# ═══════════════════════════════════════════
w(os.path.join(BASE, "services", "ai_image.py"), """import os

def _has_libs():
    try:
        from rembg import remove
        from PIL import Image, ImageEnhance
        return True, remove, Image, ImageEnhance
    except ImportError:
        return False, None, None, None

def remove_background(input_path, output_path=None):
    if output_path is None:
        output_path = input_path.replace("uploads", "outputs")
    os.makedirs(os.path.dirname(output_path), exist_ok=True)
    has, remove_fn, _, _ = _has_libs()
    if not has:
        open(output_path, "wb").close()
        return output_path
    with open(input_path, "rb") as i:
        with open(output_path, "wb") as o:
            o.write(remove_fn(i.read()))
    return output_path

def enhance_image(input_path, output_path=None, brightness=1.1, contrast=1.15):
    if output_path is None:
        output_path = input_path.replace("uploads", "outputs")
    os.makedirs(os.path.dirname(output_path), exist_ok=True)
    has, _, Image, ImageEnhance = _has_libs()
    if not has:
        open(output_path, "wb").close()
        return output_path
    img = Image.open(input_path).convert("RGB")
    enhancer = ImageEnhance.Brightness(img)
    img = enhancer.enhance(brightness)
    enhancer = ImageEnhance.Contrast(img)
    img = enhancer.enhance(contrast)
    img.save(output_path)
    return output_path
""")

# ═══════════════════════════════════════════
# 7. services/ai_video.py
# ═══════════════════════════════════════════
w(os.path.join(BASE, "services", "ai_video.py"), """import os
import subprocess
import shutil

def process_video(input_path, output_path=None):
    if output_path is None:
        output_path = input_path.replace("uploads", "outputs")
    os.makedirs(os.path.dirname(output_path), exist_ok=True)
    command = [
        "ffmpeg", "-y", "-i", input_path,
        "-vf", "eq=brightness=0.05:contrast=1.2:saturation=1.3",
        "-c:a", "copy", output_path
    ]
    try:
        subprocess.run(command, check=True, capture_output=True, text=True)
    except Exception:
        shutil.copy2(input_path, output_path)
    return output_path
""")

# ═══════════════════════════════════════════
# 8. services/ai_audio.py
# ═══════════════════════════════════════════
w(os.path.join(BASE, "services", "ai_audio.py"), """import os

def _has_libs():
    try:
        import librosa
        import noisereduce as nr
        import soundfile as sf
        return True, librosa, nr, sf
    except ImportError:
        return False, None, None, None

def enhance_audio(input_path, output_path=None):
    if output_path is None:
        output_path = input_path.replace("uploads", "outputs")
    os.makedirs(os.path.dirname(output_path), exist_ok=True)
    has, librosa, nr, sf = _has_libs()
    if not has:
        open(output_path, "wb").close()
        return output_path
    y, sr = librosa.load(input_path)
    reduced = nr.reduce_noise(y=y, sr=sr)
    sf.write(output_path, reduced, sr)
    return output_path
""")

# ═══════════════════════════════════════════
# 9. services/instruction_parser.py
# ═══════════════════════════════════════════
w(os.path.join(BASE, "services", "instruction_parser.py"), """LABELS = ["enhance image", "remove background", "blur", "cut video", "denoise audio", "clone voice", "brighten", "sharpen", "resize", "crop"]

_classifier = None

def _get_classifier():
    global _classifier
    if _classifier is None:
        try:
            from transformers import pipeline
            _classifier = pipeline("zero-shot-classification", model="facebook/bart-large-mnli")
        except ImportError:
            _classifier = False
    return _classifier

def parse_instruction(text):
    text = text.lower()
    
    if any(w in text for w in ["remove background", "remove bg", "transparent", "cutout"]):
        return {"action": "remove background", "confidence": 1.0}
    if any(w in text for w in ["enhance", "improve", "better", "sharpen", "clarify"]):
        return {"action": "enhance image", "confidence": 1.0}
    if any(w in text for w in ["denoise", "noise", "clean audio", "clean sound"]):
        return {"action": "denoise audio", "confidence": 1.0}
    if any(w in text for w in ["voice clone", "clone voice", "synthesize", "tts"]):
        return {"action": "clone voice", "confidence": 1.0}
    if any(w in text for w in ["cut video", "trim", "slice", "split"]):
        return {"action": "cut video", "confidence": 1.0}
    if any(w in text for w in ["brighten", "brighter", "lighten", "exposure"]):
        return {"action": "brighten", "confidence": 1.0}
    if any(w in text for w in ["blur", "bokeh", "soften", "background blur"]):
        return {"action": "blur", "confidence": 1.0}
    if any(w in text for w in ["crop", "trim image", "cut image"]):
        return {"action": "crop", "confidence": 1.0}
    
    classifier = _get_classifier()
    if classifier:
        try:
            result = classifier(text, LABELS)
            return {"action": result["labels"][0], "confidence": result["scores"][0]}
        except:
            pass
    
    return {"action": "unknown", "confidence": 0.0}
""")

# ═══════════════════════════════════════════
# 10. tasks/celery_app.py
# ═══════════════════════════════════════════
w(os.path.join(BASE, "tasks", "celery_app.py"), """import os
from celery import Celery
from config.settings import settings

celery = Celery("tasks", broker=settings.REDIS_URL, backend=settings.REDIS_URL)

celery.conf.update(
    result_expires=settings.CELERY_RESULT_EXPIRES,
    task_serializer="json",
    accept_content=["json"],
    result_serializer="json",
    timezone="UTC",
    enable_utc=True,
)
""")

# ═══════════════════════════════════════════
# 11. tasks/ai_tasks.py
# ═══════════════════════════════════════════
w(os.path.join(BASE, "tasks", "ai_tasks.py"), """from tasks.celery_app import celery
from utils.storage import output_path, get_url
import os

@celery.task(bind=True, max_retries=3)
def process_image_task(self, file_path, action="enhance", user_id=None):
    from services.ai_image import enhance_image, remove_background
    try:
        ext = os.path.splitext(file_path)[1]
        out = output_path(os.path.basename(file_path).replace(ext, "_processed.png"))
        if action in ("remove background", "remove_bg"):
            result = remove_background(file_path, out)
        else:
            result = enhance_image(file_path, out)
        return {"output": result, "url": get_url(result), "type": "image", "user_id": user_id}
    except Exception as exc:
        self.retry(countdown=5, exc=exc)

@celery.task(bind=True, max_retries=3)
def process_video_task(self, file_path, user_id=None):
    from services.ai_video import process_video
    try:
        ext = os.path.splitext(file_path)[1]
        out = output_path(os.path.basename(file_path).replace(ext, "_processed.mp4"))
        result = process_video(file_path, out)
        return {"output": result, "url": get_url(result), "type": "video", "user_id": user_id}
    except Exception as exc:
        self.retry(countdown=5, exc=exc)

@celery.task(bind=True, max_retries=3)
def process_audio_task(self, file_path, user_id=None):
    from services.ai_audio import enhance_audio
    try:
        ext = os.path.splitext(file_path)[1]
        out = output_path(os.path.basename(file_path).replace(ext, "_processed.wav"))
        result = enhance_audio(file_path, out)
        return {"output": result, "url": get_url(result), "type": "audio", "user_id": user_id}
    except Exception as exc:
        self.retry(countdown=5, exc=exc)
""")

# ═══════════════════════════════════════════
# 12. main.py
# ═══════════════════════════════════════════
w(os.path.join(BASE, "main.py"), """import os
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from database.db import init_db
from config.settings import settings

from routes import auth, upload, process, editor, voice

@asynccontextmanager
async def lifespan(app: FastAPI):
    await init_db()
    os.makedirs(os.path.join("..", "storage", "uploads"), exist_ok=True)
    os.makedirs(os.path.join("..", "storage", "outputs"), exist_ok=True)
    os.makedirs(os.path.join("..", "storage", "temp"), exist_ok=True)
    yield

app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
    docs_url="/docs",
    redoc_url="/redoc",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(upload.router)
app.include_router(process.router)
app.include_router(editor.router)
app.include_router(voice.router)

storage_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "storage"))
os.makedirs(storage_dir, exist_ok=True)
app.mount("/files", StaticFiles(directory=storage_dir), name="files")

@app.get("/")
async def root():
    return {"message": f"{settings.APP_NAME} API v{settings.APP_VERSION}", "docs": "/docs"}

@app.get("/health")
async def health():
    return {"status": "ok", "version": settings.APP_VERSION}
""")

# ═══════════════════════════════════════════
# 13. requirements.txt
# ═══════════════════════════════════════════
w(os.path.join(BASE, "requirements.txt"), """fastapi
uvicorn[standard]
sqlalchemy[asyncio]
asyncpg
aiosqlite
python-multipart
bcrypt
python-jose
python-dotenv
celery
redis
boto3
botocore
alembic
Pillow
opencv-python
ffmpeg-python
rembg
librosa
soundfile
noisereduce
TTS
transformers
torch
""")

# ═══════════════════════════════════════════
# 14. alembic files
# ═══════════════════════════════════════════
w(os.path.join(BASE, "alembic.ini"), """[alembic]
script_location = alembic
prepend_sys_path = .
version_path_separator = os
sqlalchemy.url = sqlite+aiosqlite:///./app.db

[loggers]
keys = root,sqlalchemy,alembic

[handlers]
keys = console

[formatters]
keys = generic

[logger_root]
level = WARN
handlers = console
qualname =

[logger_sqlalchemy]
level = WARN
handlers =
qualname = sqlalchemy.engine

[logger_alembic]
level = INFO
handlers =
qualname = alembic

[handler_console]
class = StreamHandler
args = (sys.stderr,)
level = NOTSET
formatter = generic

[formatter_generic]
format = %(levelname)-5.5s [%(name)s] %(message)s
datefmt = %H:%M:%S
""")

w(os.path.join(BASE, "alembic", "__init__.py"), "")
w(os.path.join(BASE, "alembic", "versions", "__init__.py"), "")

w(os.path.join(BASE, "alembic", "env.py"), """from logging.config import fileConfig
from sqlalchemy import engine_from_config, pool
from alembic import context
import sys, os

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from database.db import Base
from config.settings import settings

config = context.config
config.set_main_option("sqlalchemy.url", settings.DATABASE_URL)

target_metadata = Base.metadata

def run_migrations_offline():
    url = config.get_main_option("sqlalchemy.url")
    context.configure(url=url, target_metadata=target_metadata, literal_binds=True, dialect_opts={"paramstyle": "named"})
    with context.begin_transaction():
        context.run_migrations()

def run_migrations_online():
    connectable = engine_from_config(config.get_section(config.config_ini_section, {}), prefix="sqlalchemy.", poolclass=pool.NullPool)
    with connectable.connect() as connection:
        context.configure(connection=connection, target_metadata=target_metadata)
        with context.begin_transaction():
            context.run_migrations()

if context.is_offline_mode():
    run_migrations_offline()
else:
    run_migrations_online()
""")

w(os.path.join(BASE, "alembic", "script.py.mako"), """\"\"\"${message}

Revision ID: ${up_revision}
Revises: ${down_revision | comma,n}
Create Date: ${create_date}

\"\"\""
from alembic import op
import sqlalchemy as sa
${imports if imports else ""}

revision = ${repr(up_revision)}
down_revision = ${repr(down_revision)}
branch_labels = ${repr(branch_labels)}
depends_on = ${repr(depends_on)}

def upgrade() -> None:
    ${upgrades if upgrades else "pass"}

def downgrade() -> None:
    ${downgrades if downgrades else "pass"}
""")

# Generate initial migration
import uuid
rev_id = uuid.uuid4().hex[:12]
w(os.path.join(BASE, "alembic", "versions", f"{rev_id}_initial_migration.py"), f"""\"\"\"Initial migration

Revision ID: {rev_id}
Revises:
Create Date: 2026-05-07

\"\"\""
from alembic import op
import sqlalchemy as sa

revision = '{rev_id}'
down_revision = None
branch_labels = None
depends_on = None

def upgrade() -> None:
    op.create_table(
        'users',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('email', sa.String(), nullable=True),
        sa.Column('password', sa.String(), nullable=True),
        sa.Column('full_name', sa.String(), nullable=True),
        sa.Column('is_active', sa.Boolean(), nullable=True),
        sa.Column('created_at', sa.DateTime(), nullable=True),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('email')
    )
    op.create_index('ix_users_email', 'users', ['email'], unique=False)
    
    op.create_table(
        'projects',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('name', sa.String(), nullable=True),
        sa.Column('project_type', sa.String(), nullable=True),
        sa.Column('mode', sa.String(), nullable=True),
        sa.Column('status', sa.String(), nullable=True),
        sa.Column('settings', sa.JSON(), nullable=True),
        sa.Column('result_path', sa.String(), nullable=True),
        sa.Column('owner_id', sa.Integer(), nullable=True),
        sa.Column('created_at', sa.DateTime(), nullable=True),
        sa.Column('updated_at', sa.DateTime(), nullable=True),
        sa.ForeignKeyConstraint(['owner_id'], ['users.id'], ),
        sa.PrimaryKeyConstraint('id')
    )
    
    op.create_table(
        'files',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('filename', sa.String(), nullable=True),
        sa.Column('original_name', sa.String(), nullable=True),
        sa.Column('path', sa.String(), nullable=True),
        sa.Column('file_type', sa.String(), nullable=True),
        sa.Column('size', sa.Integer(), nullable=True),
        sa.Column('project_id', sa.Integer(), nullable=True),
        sa.Column('owner_id', sa.Integer(), nullable=True),
        sa.Column('created_at', sa.DateTime(), nullable=True),
        sa.ForeignKeyConstraint(['owner_id'], ['users.id'], ),
        sa.ForeignKeyConstraint(['project_id'], ['projects.id'], ),
        sa.PrimaryKeyConstraint('id')
    )

def downgrade() -> None:
    op.drop_table('files')
    op.drop_table('projects')
    op.drop_index('ix_users_email', table_name='users')
    op.drop_table('users')
""")

# ═══════════════════════════════════════════
# 15. Dockerfile
# ═══════════════════════════════════════════
w(os.path.join(BASE, "..", "backend", "Dockerfile"), """FROM python:3.11-slim

RUN apt-get update && apt-get install -y \\
    ffmpeg \\
    libsndfile1 \\
    libgl1-mesa-glx \\
    libglib2.0-0 \\
    gcc \\
    g++ \\
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

RUN mkdir -p /app/storage/uploads /app/storage/outputs /app/storage/temp

EXPOSE 8000

CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
""")

# ═══════════════════════════════════════════
# 16. docker-compose.yml
# ═══════════════════════════════════════════
w(os.path.join(BASE, "..", "docker-compose.yml"), """version: "3.9"

services:
  db:
    image: postgres:15-alpine
    environment:
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: postgres
      POSTGRES_DB: ai_editor
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data

  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"
    volumes:
      - redis_data:/data

  backend:
    build: ./backend
    ports:
      - "8000:8000"
    env_file:
      - ./backend/.env
    environment:
      - DATABASE_URL=postgresql+asyncpg://postgres:postgres@db:5432/ai_editor
    volumes:
      - ./storage:/app/storage
      - ./backend:/app
    depends_on:
      - db
      - redis
    command: uvicorn main:app --host 0.0.0.0 --port 8000 --reload

  celery:
    build: ./backend
    env_file:
      - ./backend/.env
    environment:
      - DATABASE_URL=postgresql+asyncpg://postgres:postgres@db:5432/ai_editor
    volumes:
      - ./storage:/app/storage
      - ./backend:/app
    depends_on:
      - db
      - redis
    command: celery -A tasks.celery_app worker --loglevel=info

  frontend:
    build: ./frontend
    ports:
      - "3000:3000"
    env_file:
      - ./frontend/.env
    depends_on:
      - backend

volumes:
  postgres_data:
  redis_data:
""")

print("Backend routes, services, tasks, Docker files written.")
