from fastapi import APIRouter

from ..model.cctv_model import CctvModel
from ..service.cctv_service import CctvService

router = APIRouter(prefix="/cctv")
cctv_service = CctvService()


@router.get("", response_model=CctvModel)
def get_cctv():
    return cctv_service.get_cctv()


