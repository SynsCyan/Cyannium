from fastapi import APIRouter, Depends, HTTPException

from shared.auth.service.auth_service import require_admin
from ..model.admin_model import MemberListResponse, ServerStatusResponse, UploadedFile
from ..service.admin_service import AdminService

# 이 라우터의 모든 주소는 관리자만 쓸 수 있다.
router = APIRouter(prefix="/admin", dependencies=[Depends(require_admin)])
admin_service = AdminService()


@router.get("/members", response_model=MemberListResponse)
def get_members():
    try:
        return admin_service.get_members()
    except ValueError as error:
        raise HTTPException(status_code=503, detail=str(error)) from error


@router.get("/status", response_model=ServerStatusResponse)
def get_status():
    return admin_service.get_status()


@router.get("/files", response_model=list[UploadedFile])
def get_files():
    return admin_service.get_files()
