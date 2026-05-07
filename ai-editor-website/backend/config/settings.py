import os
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
