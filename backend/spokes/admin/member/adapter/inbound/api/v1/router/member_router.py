from dataclasses import asdict
import os
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException

from shared.auth.adapter.inbound.api.v1.schema.auth_model import AuthUser
from shared.auth.use_cases.interactors.auth_interactor import is_admin_email, require_admin
from ......use_cases.interactors.member_interactor import MemberInteractor
from ......use_cases.ports.member_repository_port import MemberGatewayError, MemberNotFoundError
from .....outbound.repositories.supabase_member_repository import SupabaseMemberRepository
from ..schema.member_schema import (
    MemberBanRequest,
    MemberDeleteRequest,
    MemberListSchema,
    MemberLogListSchema,
    MemberLogSchema,
    MemberSchema,
)

router = APIRouter(prefix="/admin/members", dependencies=[Depends(require_admin)])

ERRORS = (ValueError, PermissionError, MemberNotFoundError, MemberGatewayError)


def get_interactor() -> MemberInteractor:
    repository = SupabaseMemberRepository(os.getenv("SUPABASE_URL"), os.getenv("SUPABASE_SECRET_KEY"))
    return MemberInteractor(repository, is_admin_email)


def to_http_error(error: Exception) -> HTTPException:
    if isinstance(error, MemberNotFoundError):
        return HTTPException(status_code=404, detail="이미 없는 회원입니다. 목록을 새로고침해 주세요.")
    if isinstance(error, PermissionError):
        return HTTPException(status_code=403, detail=str(error))
    if isinstance(error, ValueError):
        return HTTPException(status_code=400, detail=str(error))
    return HTTPException(status_code=502, detail=str(error))


@router.get("", response_model=MemberListSchema)
def list_members(interactor: MemberInteractor = Depends(get_interactor)):
    try:
        return MemberListSchema(members=[MemberSchema(**asdict(member)) for member in interactor.list_members()])
    except ERRORS as error:
        raise to_http_error(error) from error


@router.get("/logs", response_model=MemberLogListSchema)
def list_logs(interactor: MemberInteractor = Depends(get_interactor)):
    try:
        return MemberLogListSchema(logs=[MemberLogSchema(**asdict(log)) for log in interactor.list_logs()])
    except ERRORS as error:
        raise to_http_error(error) from error


@router.put("/{member_id}/ban")
def set_banned(
    member_id: UUID,
    data: MemberBanRequest,
    admin: AuthUser = Depends(require_admin),
    interactor: MemberInteractor = Depends(get_interactor),
):
    try:
        interactor.set_banned(admin.email, str(member_id), data.banned)
    except ERRORS as error:
        raise to_http_error(error) from error
    return {"ok": True}


@router.delete("/{member_id}")
def delete_member(
    member_id: UUID,
    data: MemberDeleteRequest,
    admin: AuthUser = Depends(require_admin),
    interactor: MemberInteractor = Depends(get_interactor),
):
    try:
        interactor.delete_member(admin.email, str(member_id), data.confirm_email)
    except ERRORS as error:
        raise to_http_error(error) from error
    return {"ok": True}
