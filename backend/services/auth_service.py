from sqlalchemy.orm import Session
from fastapi import HTTPException

from models.user_model import User
from utils.security import hash_password, verify_password
from utils.jwt_handler import create_token


def register_user(db: Session, email: str, password: str, full_name: str = "") -> User:
    if db.query(User).filter(User.email == email).first():
        raise HTTPException(status_code=400, detail="Email already registered")
    user = User(email=email, password=hash_password(password), full_name=full_name or "")
    db.add(user)
    db.commit()
    db.refresh(user)
    return user


def login_user(db: Session, email: str, password: str) -> dict:
    user = db.query(User).filter(User.email == email).first()
    if not user or not verify_password(password, user.password):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    access = create_token({"user_id": user.id, "email": user.email})
    refresh = create_token({"user_id": user.id, "email": user.email}, token_type="refresh")
    return {"access_token": access, "refresh_token": refresh, "token_type": "bearer", "user": user}
