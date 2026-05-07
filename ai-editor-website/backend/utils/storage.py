import os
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
    rel = file_path.replace(STORAGE_DIR, "").replace("\\", "/").replace("\", "/")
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
