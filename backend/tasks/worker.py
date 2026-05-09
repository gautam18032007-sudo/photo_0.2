from tasks.celery_app import celery

celery.worker_main()
