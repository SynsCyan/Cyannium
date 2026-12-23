import os

from fastapi import APIRouter, Depends, HTTPException

from shared.auth.adapter.inbound.api.v1.schema.auth_model import AuthUser
from shared.auth.use_cases.interactors.auth_interactor import require_user
from spokes.admin.mail.adapter.outbound.repositories.supabase_contact_repository import SupabaseContactRepository
from spokes.admin.mail.use_cases.dtos.contact_dto import ContactDto
from spokes.admin.mail.use_cases.ports.mail_repository_port import MailGatewayError
from ......use_cases.interactors.office_interactor import OfficeInteractor
from ..schema.office_schema import OfficeMemberSchema, OfficeSchema

router = APIRouter(prefix="/office")


def get_interactor() -> OfficeInteractor:
    secret_key = os.getenv("SUPABASE_SECRET_KEY", "")
    repository = SupabaseContactRepository(os.getenv("SUPABASE_URL"), secret_key)
    return OfficeInteractor(
        repository,
        secret_key,
        personal_emails=os.getenv("TEAM_PERSONAL_EMAILS", ""),
        rooms=os.getenv("TEAM_ROOMS", ""),
        admin_name=os.getenv("TEAM_ADMIN_NAME", ""),
    )


def to_schema(interactor: OfficeInteractor, members: list[ContactDto], me: int | None) -> OfficeSchema:
    # 이메일 주소는 내보내지 않고, 도메인에서 딴 닉네임만 보낸다.
    return OfficeSchema(
        team=interactor.TEAM,
        channel=interactor.channel_name(),
        members=[
            OfficeMemberSchema(
                id=member.id or 0,
                name=member.name,
                nickname=interactor.nickname(member.email),
                role=member.role,
            )
            for member in members
        ],
        me=me,
    )


@router.get("/team", response_model=OfficeSchema)
def get_team(user: AuthUser = Depends(require_user), interactor: OfficeInteractor = Depends(get_interactor)):
    try:
        members, me = interactor.get_team(user)
    except PermissionError as error:
        raise HTTPException(status_code=403, detail=str(error)) from error
    except MailGatewayError as error:
        raise HTTPException(status_code=502, detail=str(error)) from error
    return to_schema(interactor, members, me)
