import os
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
