from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from datetime import datetime

from database.db import get_db
from models.user_model import User
from schemas.user_schema import UserRegister, UserLogin, UserResponse, TokenResponse
from utils.security import hash_password, verify_password
from utils.jwt_handler import create_token, verify_token, get_current_user

router = APIRouter()

@router.post("/register", response_model=TokenResponse, status_code=status.HTTP_201_CREATED)
def register(user_data: UserRegister, db: Session = Depends(get_db)):
    """
    Register a new user.
    
    - **email**: User email address (must be unique)
    - **password**: User password (minimum 8 characters recommended)
    - **full_name**: Optional user full name
    """
    # Check if user already exists
    existing_user = db.query(User).filter(User.email == user_data.email).first()
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered"
        )
    
    # Create new user
    new_user = User(
        email=user_data.email,
        password=hash_password(user_data.password),
        full_name=user_data.full_name or "",
        created_at=datetime.utcnow(),
        updated_at=datetime.utcnow()
    )
    
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    
    # Generate tokens
    access_token = create_token({"user_id": new_user.id, "email": new_user.email})
    refresh_token = create_token(
        {"user_id": new_user.id, "email": new_user.email},
        token_type="refresh"
    )
    
    return {
        "access_token": access_token,
        "refresh_token": refresh_token,
        "token_type": "bearer",
        "user": UserResponse.from_orm(new_user)
    }

@router.post("/login", response_model=TokenResponse)
def login(credentials: UserLogin, db: Session = Depends(get_db)):
    """
    User login endpoint.
    
    - **email**: User email address
    - **password**: User password
    
    Returns access token and refresh token on successful login.
    """
    # Find user by email
    user = db.query(User).filter(User.email == credentials.email).first()
    
    if not user or not verify_password(credentials.password, user.password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password"
        )
    
    # Generate tokens
    access_token = create_token({"user_id": user.id, "email": user.email})
    refresh_token = create_token(
        {"user_id": user.id, "email": user.email},
        token_type="refresh"
    )
    
    return {
        "access_token": access_token,
        "refresh_token": refresh_token,
        "token_type": "bearer",
        "user": UserResponse.from_orm(user)
    }

@router.post("/refresh", response_model=TokenResponse)
def refresh_token(data: dict, db: Session = Depends(get_db)):
    """
    Refresh access token using refresh token.
    
    - **refresh_token**: The refresh token received from login/register
    """
    try:
        payload = verify_token(data.get("refresh_token"), token_type="refresh")
        user_id = payload.get("user_id")
    except Exception:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid refresh token"
        )
    
    # Get user
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
    
    # Generate new tokens
    new_access_token = create_token({"user_id": user.id, "email": user.email})
    new_refresh_token = create_token(
        {"user_id": user.id, "email": user.email},
        token_type="refresh"
    )
    
    return {
        "access_token": new_access_token,
        "refresh_token": new_refresh_token,
        "token_type": "bearer",
        "user": UserResponse.from_orm(user)
    }

@router.get("/me", response_model=UserResponse)
def get_current_user_info(current_user: User = Depends(get_current_user)):
    """
    Get current authenticated user information.
    """
    return UserResponse.from_orm(current_user)

@router.post("/logout")
def logout():
    """
    Logout endpoint. Client should discard tokens after this.
    """
    return {"message": "Successfully logged out"}
        new_access = create_token({"user_id": user_id})
        return {"token": new_access}
    except:
        raise HTTPException(status_code=401, detail="Invalid refresh token")

@router.get("/me")
def me(current_user: dict = Depends(get_current_user), db: Session = Depends(get_db)):
    user = db.query(User).filter(User.id == current_user["user_id"]).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return {"id": user.id, "email": user.email, "full_name": user.full_name, "is_active": user.is_active}
