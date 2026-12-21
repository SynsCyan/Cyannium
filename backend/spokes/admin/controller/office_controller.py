from fastapi import APIRouter, Depends, Query
from fastapi.responses import StreamingResponse

from shared.auth.service.auth_service import require_admin
from ..service.office_service import OfficeService

router = APIRouter(prefix="/admin/office", dependencies=[Depends(require_admin)])
office_service = OfficeService()


# interval은 단계 사이의 초, steps는 보낼 단계 수다.
@router.get("/stream", response_class=StreamingResponse)
def get_stream(
    interval: float = Query(default=3, ge=0.1, le=60),
    steps: int | None = Query(default=None, ge=1, le=100),
):
    return StreamingResponse(
        office_service.stream(interval, steps),
        media_type="text/event-stream",
        # 중간 서버가 모아 두지 않고 바로 전달하게 한다.
        headers={"Cache-Control": "no-cache", "X-Accel-Buffering": "no"},
    )
