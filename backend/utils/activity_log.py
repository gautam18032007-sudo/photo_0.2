def log(db, user_id: int, action: str, detail: str | None = None, ip: str | None = None):
    """Safe no-op activity logger until an ActivityLog model/table is added."""
    return {"user_id": user_id, "action": action, "detail": detail, "ip": ip}
