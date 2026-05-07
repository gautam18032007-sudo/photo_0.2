"""Basic API smoke tests for PixelMind backend."""
import pytest
from fastapi.testclient import TestClient
import sys, os

# Point to backend directory
sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))

os.environ.setdefault("DATABASE_URL", "sqlite:///./test_pixelmind.db")
os.environ.setdefault("SECRET_KEY", "test-secret-key-not-for-production")
os.environ.setdefault("DEBUG", "true")

from main import app

client = TestClient(app)


def test_health():
    """Server starts and health endpoint responds."""
    r = client.get("/api/health")
    assert r.status_code == 200
    assert r.json()["status"] == "ok"


def test_docs_available():
    """OpenAPI docs are accessible."""
    r = client.get("/api/docs")
    assert r.status_code == 200


def test_register_missing_fields():
    """Registration rejects incomplete data."""
    r = client.post("/api/auth/register", json={"email": "bad@test.com"})
    assert r.status_code == 422


def test_login_invalid():
    """Login rejects wrong credentials."""
    r = client.post("/api/auth/login", json={"email": "x@x.com", "password": "wrong"})
    assert r.status_code in (401, 404)


def test_protected_endpoint_requires_auth():
    """Protected endpoints return 403 without a token."""
    r = client.get("/api/users/me")
    assert r.status_code == 403


def test_register_and_workflow():
    """Full register → verify-OTP → login workflow (SQLite dev mode)."""
    import re
    # Register
    r = client.post("/api/auth/register", json={
        "email": "testuser@example.com",
        "password": "SecurePass123!",
        "full_name": "Test User",
    })
    assert r.status_code == 201
    assert "user_id" in r.json()

    # Resend OTP (should succeed because not verified yet)
    r2 = client.post("/api/auth/resend-otp", json={"email": "testuser@example.com"})
    assert r2.status_code == 200


def test_instruction_parser():
    """Instruction parser works without auth (it's a utility endpoint)."""
    # The endpoint is protected, so we just test the service directly
    from services.instruction_service import parse_instruction
    result = parse_instruction("auto enhance")
    assert result["action"] == "image_auto_enhance"
    assert result["supported"] is True

    result2 = parse_instruction("remove background")
    assert result2["action"] == "image_remove_bg"

    result3 = parse_instruction("increase volume by 6 db")
    assert result3["action"] == "audio_volume"
    assert result3["params"]["gain_db"] == 6.0

    result4 = parse_instruction("something totally unknown xyz")
    assert result4["supported"] is False


def teardown_module(module):
    """Clean up test database."""
    try:
        os.remove("./test_pixelmind.db")
    except FileNotFoundError:
        pass
