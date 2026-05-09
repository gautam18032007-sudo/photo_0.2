import os
import uuid
from pathlib import Path
from typing import Tuple, Optional
from fastapi import UploadFile
from datetime import datetime

def generate_filename(prefix: str = "file", extension: str = ".png") -> str:
    """
    Generate a unique filename with prefix and extension.
    
    - **prefix**: Filename prefix (e.g., "uploaded", "edited")
    - **extension**: File extension (e.g., ".png", ".jpg")
    
    Returns: {prefix}_{uuid}.{ext}
    """
    unique_id = str(uuid.uuid4())[:8]
    timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
    return f"{prefix}_{timestamp}_{unique_id}{extension}"

async def save_uploaded_file(
    file: UploadFile,
    content: bytes,
    upload_dir: str = "storage/uploads"
) -> Tuple[str, str]:
    """
    Save uploaded file to disk.
    
    - **file**: UploadFile object
    - **content**: File content bytes
    - **upload_dir**: Directory to save file
    
    Returns: (file_path, filename)
    """
    os.makedirs(upload_dir, exist_ok=True)
    
    # Generate unique filename
    ext = Path(file.filename).suffix
    if not ext:
        ext = ".bin"
    
    filename = generate_filename("upload", ext)
    file_path = os.path.join(upload_dir, filename)
    
    # Write file
    with open(file_path, "wb") as f:
        f.write(content)
    
    return file_path, filename

def delete_file(file_path: str) -> bool:
    """
    Delete a file from disk.
    
    - **file_path**: Path to file
    
    Returns: True if successful, False otherwise
    """
    try:
        if os.path.exists(file_path):
            os.remove(file_path)
            return True
        return False
    except Exception:
        return False

def get_file_info(file_path: str) -> Optional[dict]:
    """
    Get file information.
    
    - **file_path**: Path to file
    
    Returns: File info dict or None
    """
    try:
        if not os.path.exists(file_path):
            return None
        
        stat = os.stat(file_path)
        return {
            "filename": os.path.basename(file_path),
            "size": stat.st_size,
            "modified": datetime.fromtimestamp(stat.st_mtime).isoformat(),
            "exists": True
        }
    except Exception:
        return None

def validate_file(file: UploadFile) -> bool:
    """
    Basic file validation.
    
    - **file**: UploadFile object
    
    Returns: True if valid, False otherwise
    """
    if not file or not file.filename:
        return False
    return True

def get_file_extension(filename: str) -> str:
    """Get file extension"""
    return Path(filename).suffix.lower()

def is_image_file(filename: str) -> bool:
    """Check if file is an image"""
    image_extensions = {".jpg", ".jpeg", ".png", ".gif", ".bmp", ".webp", ".tiff"}
    return get_file_extension(filename) in image_extensions

def is_video_file(filename: str) -> bool:
    """Check if file is a video"""
    video_extensions = {".mp4", ".avi", ".mov", ".mkv", ".webm", ".flv", ".wmv"}
    return get_file_extension(filename) in video_extensions

def is_audio_file(filename: str) -> bool:
    """Check if file is audio"""
    audio_extensions = {".mp3", ".wav", ".flac", ".aac", ".ogg", ".m4a", ".wma"}
    return get_file_extension(filename) in audio_extensions

