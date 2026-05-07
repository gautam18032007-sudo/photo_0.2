from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from database.db import get_db
from utils.jwt_handler import get_current_user
from models.file import File

router = APIRouter(tags=["voice"])

@router.post("/voice-clone")
async def clone(
    data: dict,
    db: AsyncSession = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    if not data.get("permission"):
        raise HTTPException(status_code=403, detail="Voice cloning requires explicit consent. Set permission=true to confirm you have rights to clone this voice.")
    
    speaker_wav = data.get("speaker_wav")
    if not speaker_wav:
        raise HTTPException(status_code=400, detail="speaker_wav is required")
    
    filename = os.path.basename(speaker_wav)
    result = await db.execute(
        select(File).where(File.filename == filename, File.owner_id == current_user["user_id"])
    )
    file = result.scalar_one_or_none()
    if not file:
        raise HTTPException(status_code=403, detail="You can only clone voices from files you uploaded")
    
    return {"msg": "Voice clone request accepted", "status": "queued", "user_id": current_user["user_id"]}

import os
