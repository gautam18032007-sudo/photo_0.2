import bcrypt


def hash_password(password: str) -> str:
    """Hash a password safely with bcrypt."""
    if not isinstance(password, str) or not password:
        raise ValueError("Password is required")
    # bcrypt accepts max 72 bytes; trimming avoids runtime errors on very long input.
    password_bytes = password.encode("utf-8")[:72]
    return bcrypt.hashpw(password_bytes, bcrypt.gensalt()).decode("utf-8")


def verify_password(password: str, hashed_password: str) -> bool:
    """Verify a password against a stored bcrypt hash."""
    if not password or not hashed_password:
        return False
    try:
        return bcrypt.checkpw(password.encode("utf-8")[:72], hashed_password.encode("utf-8"))
    except Exception:
        return False
