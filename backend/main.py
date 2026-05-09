import os
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import JSONResponse

from database.db import init_db
from config.settings import settings
from routes import auth, upload, process, editor, voice, projects, users, timeline, ai, subtitles, exports, templates, collaboration

@asynccontextmanager
async def lifespan(app: FastAPI):
    """
    Application lifecycle management.
    Startup: Initialize database and create directories
    Shutdown: Cleanup resources
    """
    # Startup
    init_db()
    print(f"✓ Database initialized")
    print(f"✓ App running in {settings.ENVIRONMENT} mode")
    
    yield
    
    # Shutdown
    print("✓ Application shutdown")

# Create FastAPI application
app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
    description="Professional AI-powered multimedia editor API with image, video and audio workflow support",
    docs_url="/docs",
    redoc_url="/redoc",
    lifespan=lifespan,
)

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
    allow_headers=["Content-Type", "Authorization"],
)

# Include routers
app.include_router(auth.router, prefix="/api/auth", tags=["Authentication"])
app.include_router(upload.router, prefix="/api/upload", tags=["Upload"])
app.include_router(process.router, prefix="/api/process", tags=["Processing"])
app.include_router(editor.router, prefix="/api/editor", tags=["Editor"])
app.include_router(voice.router, prefix="/api/voice", tags=["Voice"])
app.include_router(projects.router, prefix="/api/projects", tags=["Projects"])
app.include_router(users.router, prefix="/api/users", tags=["Users"])
app.include_router(timeline.router, prefix="/api/timeline", tags=["Timeline"])
app.include_router(ai.router, prefix="/api/ai", tags=["AI Commands"])
app.include_router(subtitles.router, prefix="/api/subtitles", tags=["Subtitles"])
app.include_router(exports.router, prefix="/api/exports", tags=["Exports"])
app.include_router(templates.router, prefix="/api/templates", tags=["Templates"])
app.include_router(collaboration.router, prefix="/api/collaboration", tags=["Collaboration"])

# Mount static files for uploads
storage_dir = settings.UPLOAD_DIR
os.makedirs(storage_dir, exist_ok=True)
app.mount("/files", StaticFiles(directory=storage_dir), name="files")
os.makedirs(settings.OUTPUT_DIR, exist_ok=True)
app.mount("/outputs", StaticFiles(directory=settings.OUTPUT_DIR), name="outputs")

# Root endpoint
@app.get("/", tags=["System"])
def root():
    """Root endpoint with API information"""
    return {
        "message": f"{settings.APP_NAME} API",
        "version": settings.APP_VERSION,
        "environment": settings.ENVIRONMENT,
        "docs_url": "/docs",
        "health_check": "/health"
    }

# Health check endpoint
@app.get("/health", tags=["System"])
@app.get("/api/health", tags=["System"])
def health():
    """Health check endpoint for monitoring"""
    return {"status": "ok", "version": settings.APP_VERSION}
