from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from database.db import get_db
from models.user import User
from utils.security import hash_password, verify_password
from utils.jwt_handler import create_token, get_current_user
from schemas.user import UserCreate, UserResponse, TokenResponse

router = APIRouter(prefix="/auth", tags=["auth"])

@router.post("/register", response_model=TokenResponse)
async def register(data: UserCreate, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(User).where(User.email == data.email))
    existing = result.scalar_one_or_none()
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    user = User(
        email=data.email,
        password=hash_password(data.password),
        full_name=data.full_name
    )
    db.add(user)
    await db.commit()
    await db.refresh(user)
    
    access_token = create_token({"user_id": user.id})
    refresh_token = create_token({"user_id": user.id}, token_type="refresh")
    
    return {
        "token": access_token,
        "refresh_token": refresh_token,
        "user": {"id": user.id, "email": user.email, "full_name": user.full_name, "is_active": user.is_active, "created_at": user.created_at}
    }

@router.post("/login", response_model=TokenResponse)
async def login(data: UserCreate, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(User).where(User.email == data.email))
    user = result.scalar_one_or_none()
    if not user or not verify_password(data.password, user.password):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    access_token = create_token({"user_id": user.id})
    refresh_token = create_token({"user_id": user.id}, token_type="refresh")
    
    return {
        "token": access_token,
        "refresh_token": refresh_token,
        "user": {"id": user.id, "email": user.email, "full_name": user.full_name, "is_active": user.is_active, "created_at": user.created_at}
    }

@router.post("/refresh")
async def refresh(data: dict):
    from utils.jwt_handler import verify_token
    try:
        payload = verify_token(data.get("refresh_token"))
        user_id = payload.get("user_id")
        new_access = create_token({"user_id": user_id})
        return {"token": new_access}
    except HTTPException:
        raise HTTPException(status_code=401, detail="Invalid refresh token")

@router.get("/me", response_model=UserResponse)
async def me(current_user: dict = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(User).where(User.id == current_user["user_id"]))
    user = result.scalar_one_or_none()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return user
