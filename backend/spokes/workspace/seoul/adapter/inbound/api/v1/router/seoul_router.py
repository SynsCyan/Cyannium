from fastapi import APIRouter, HTTPException
from fastapi.responses import FileResponse

from ......domain.entities.allocation_request import AllocationRequest
from ......domain.entities.allocation_result import AllocationResult
from ......domain.entities.seoul_entity import SeoulEntity
from ......use_cases.interactors.seoul_interactor import SeoulInteractor

router = APIRouter(prefix="/seoul")
seoul_service = SeoulInteractor()


@router.get("", response_model=SeoulEntity, response_model_exclude_none=True)
def get_seoul():
    return seoul_service.get_seoul()


# 시뮬레이션 설정의 전송 버튼이 보낸 조건으로 구별 배분 대수를 계산한다.
@router.post("/allocation", response_model=AllocationResult)
def post_allocation(request: AllocationRequest):
    try:
        return seoul_service.allocate(request)
    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error)) from error


# 화면에서 프로그레스바로 바꾼 값을 전송 버튼으로 보내면 받는다.
@router.post(
    "/session", response_model=list[SeoulEntity], response_model_exclude_none=True
)
def post_session(session: list[SeoulEntity]):
    try:
        return seoul_service.apply_session(session)
    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error)) from error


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
