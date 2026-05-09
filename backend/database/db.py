from sqlalchemy import create_engine, event
from sqlalchemy.orm import sessionmaker, declarative_base
from sqlalchemy.pool import QueuePool
from config.settings import settings

# Create engine with connection pooling
if settings.DATABASE_URL.startswith("sqlite"):
    engine = create_engine(
        settings.DATABASE_URL,
        connect_args={"check_same_thread": False},
        echo=settings.DEBUG,
    )
else:
    engine = create_engine(
        settings.DATABASE_URL,
        poolclass=QueuePool,
        pool_size=10,
        max_overflow=20,
        pool_pre_ping=True,
        echo=settings.DEBUG,
    )

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

def get_db():
    """
    Dependency function for FastAPI endpoints.
    Provides database session and ensures proper cleanup.
    """
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

def init_db():
    """
    Initialize database by creating all tables.
    Call this once during application startup.
    """
    # Import models before create_all so SQLAlchemy registers every table.
    from models.user_model import User  # noqa: F401
    from models.project_model import Project  # noqa: F401
    from models.file_model import File  # noqa: F401
    from models.advanced_models import TimelineTrack, AIHistory, ExportJob, Template, AIMemory, CollaborationPresence  # noqa: F401

    Base.metadata.create_all(bind=engine)

