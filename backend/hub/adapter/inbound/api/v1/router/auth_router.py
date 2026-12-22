from fastapi import APIRouter, Depends

from ..schema.auth_model import AuthUser
from ......use_cases.interactors.auth_interactor import require_user

router = APIRouter()


@router.get("/me", response_model=AuthUser)
def get_me(user: AuthUser = Depends(require_user)):
    return user
