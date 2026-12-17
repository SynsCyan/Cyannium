from fastapi import APIRouter

from ..model.seoul_model import SeoulModel
from ..service.seoul_service import SeoulService

router = APIRouter(prefix="/seoul")
seoul_service = SeoulService()


@router.get("", response_model=SeoulModel)
def get_seoul():
    return seoul_service.get_seoul()
