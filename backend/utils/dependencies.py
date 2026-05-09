from utils.jwt_handler import get_current_user


def require_plan(min_plan: str):
    """Development dependency placeholder. Real billing plan checks can be added later."""
    def _check(user=__import__('fastapi').Depends(get_current_user)):
        return user
    return _check
