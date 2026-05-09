from pydantic import BaseModel
from typing import Optional
from datetime import datetime

class FileUpload(BaseModel):
    """Schema for file upload response"""
    id: int
    filename: str
    file_path: str
    file_size: int
    mime_type: str
    uploaded_at: datetime
    
    class Config:
        from_attributes = True
        json_schema_extra = {
            "example": {
                "id": 1,
                "filename": "photo.jpg",
                "file_path": "/files/uploads/photo.jpg",
                "file_size": 2048000,
                "mime_type": "image/jpeg",
                "uploaded_at": "2024-01-01T00:00:00Z"
            }
        }

class ImageEdit(BaseModel):
    """Schema for image editing request"""
    file_id: int
    title: Optional[str] = None
    description: Optional[str] = None
    
    class Config:
        json_schema_extra = {
            "example": {
                "file_id": 1,
                "title": "My Edited Photo",
                "description": "Summer vacation photo"
            }
        }

class ImageExport(BaseModel):
    """Schema for image export request"""
    file_id: int
    format: str = "png"  # png, jpg, webp
    quality: int = 90
    width: Optional[int] = None
    height: Optional[int] = None
    
    class Config:
        json_schema_extra = {
            "example": {
                "file_id": 1,
                "format": "png",
                "quality": 95,
                "width": 1920,
                "height": 1080
            }
        }

