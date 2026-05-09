from datetime import datetime
from typing import Dict, List
from fastapi import APIRouter, Depends, WebSocket, WebSocketDisconnect, Query
from jose import JWTError
from sqlalchemy.orm import Session

from database.db import SessionLocal, get_db
from models.advanced_models import CollaborationPresence
from models.user_model import User
from utils.jwt_handler import get_current_user, verify_token

router = APIRouter()

class ConnectionManager:
    def __init__(self):
        self.rooms: Dict[int, List[WebSocket]] = {}

    async def connect(self, project_id: int, websocket: WebSocket):
        await websocket.accept()
        self.rooms.setdefault(project_id, []).append(websocket)

    def disconnect(self, project_id: int, websocket: WebSocket):
        if project_id in self.rooms and websocket in self.rooms[project_id]:
            self.rooms[project_id].remove(websocket)

    async def broadcast(self, project_id: int, message: dict):
        for socket in list(self.rooms.get(project_id, [])):
            try:
                await socket.send_json(message)
            except Exception:
                self.disconnect(project_id, socket)

manager = ConnectionManager()

@router.get("/{project_id}/presence")
def presence(project_id: int, db: Session = Depends(get_db), current_user=Depends(get_current_user)):
    row = db.query(CollaborationPresence).filter(CollaborationPresence.project_id == project_id, CollaborationPresence.user_id == current_user.id).first()
    if not row:
        row = CollaborationPresence(project_id=project_id, user_id=current_user.id, cursor={}, status="online")
        db.add(row)
    row.updated_at = datetime.utcnow()
    db.commit()
    rows = db.query(CollaborationPresence).filter(CollaborationPresence.project_id == project_id).all()
    return {"project_id": project_id, "online": [{"user_id": r.user_id, "status": r.status, "cursor": r.cursor or {}, "updated_at": r.updated_at} for r in rows], "websocket_url": f"/api/collaboration/{project_id}/ws"}

@router.websocket("/{project_id}/ws")
async def websocket_endpoint(websocket: WebSocket, project_id: int, token: str = Query(default="")):
    db = SessionLocal()
    user = None
    try:
        payload = verify_token(token, token_type="access")
        user = db.query(User).filter(User.id == payload.get("user_id")).first()
        if not user:
            await websocket.close(code=4401)
            return
    except Exception:
        await websocket.close(code=4401)
        return

    await manager.connect(project_id, websocket)
    await manager.broadcast(project_id, {"type": "presence", "user_id": user.id, "status": "joined"})
    try:
        while True:
            data = await websocket.receive_json()
            row = db.query(CollaborationPresence).filter(CollaborationPresence.project_id == project_id, CollaborationPresence.user_id == user.id).first()
            if not row:
                row = CollaborationPresence(project_id=project_id, user_id=user.id, cursor=data.get("cursor", {}), status="online")
                db.add(row)
            else:
                row.cursor = data.get("cursor", row.cursor or {})
                row.status = "online"
            db.commit()
            await manager.broadcast(project_id, {"type": "sync", "user_id": user.id, "payload": data})
    except WebSocketDisconnect:
        manager.disconnect(project_id, websocket)
        await manager.broadcast(project_id, {"type": "presence", "user_id": user.id, "status": "left"})
    finally:
        db.close()
