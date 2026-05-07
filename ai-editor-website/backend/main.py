import os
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
