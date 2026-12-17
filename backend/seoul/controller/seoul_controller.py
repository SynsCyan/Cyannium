from fastapi import APIRouter, HTTPException
from fastapi.responses import FileResponse

from ..model.seoul_model import SeoulModel
from ..service.seoul_service import SeoulService

router = APIRouter(prefix="/seoul")
seoul_service = SeoulService()


@router.get("", response_model=SeoulModel)
def get_seoul():
    return seoul_service.get_seoul()


@router.get("/map", response_class=FileResponse)
def get_seoul_map():
    try:
        return FileResponse(
            seoul_service.get_map_file(),
            media_type="text/html",
            # 지도를 다시 만들면 브라우저가 예전 지도를 쓰지 않게 한다.
            headers={"Cache-Control": "no-cache"},
        )
    except FileNotFoundError as error:
        raise HTTPException(status_code=404, detail=str(error)) from error
