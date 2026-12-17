from fastapi import APIRouter, Depends

from ..model.auth_model import AuthUser
from ..service.auth_service import require_user

router = APIRouter()


@router.get("/me", response_model=AuthUser)
def get_me(user: AuthUser = Depends(require_user)):
    return user
