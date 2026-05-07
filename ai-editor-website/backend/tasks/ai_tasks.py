from tasks.celery_app import celery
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
