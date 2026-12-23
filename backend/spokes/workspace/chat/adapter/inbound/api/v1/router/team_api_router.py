import os

from fastapi import APIRouter, Depends, Header, HTTPException, Query

from spokes.admin.mail.use_cases.dtos.contact_dto import ContactDto
from spokes.admin.mail.use_cases.ports.mail_repository_port import MailGatewayError
from spokes.workspace.office.adapter.inbound.api.v1.router.office_router import to_schema
from ......use_cases.interactors.chat_interactor import ChatInteractor
from ..schema.chat_schema import ChatListSchema, ChatMessageSchema, ChatSendRequest, TeamServerOfficeSchema
from .chat_router import get_interactor, read_messages, write_message

# 팀원이 각자 운영하는 서버가 부르는 주소. 사용법은 docs/team-api.md에 있다.
router = APIRouter(prefix="/team-api")


def require_server(
    x_team_key: str = Header("", max_length=200),
    interactor: ChatInteractor = Depends(get_interactor),
) -> ContactDto:
    """X-Team-Key 헤더로 어느 팀원의 서버인지 확인한다."""
    try:
        return interactor.member_for_key(x_team_key)
    except PermissionError as error:
        raise HTTPException(status_code=401, detail=str(error)) from error
    except MailGatewayError as error:
        raise HTTPException(status_code=502, detail=str(error)) from error


@router.get("/office", response_model=TeamServerOfficeSchema)
def get_office(member: ContactDto = Depends(require_server), interactor: ChatInteractor = Depends(get_interactor)):
    try:
        office = to_schema(interactor.office, interactor.office.list_team(), member.id)
    except MailGatewayError as error:
        raise HTTPException(status_code=502, detail=str(error)) from error
    return TeamServerOfficeSchema(
        **office.model_dump(),
        supabase_url=os.getenv("SUPABASE_URL", "").strip().rstrip("/"),
        supabase_publishable_key=os.getenv("SUPABASE_PUBLISHABLE_KEY", "").strip(),
    )


@router.get("/messages", response_model=ChatListSchema, dependencies=[Depends(require_server)])
def list_messages(after_id: int | None = Query(None, ge=0), interactor: ChatInteractor = Depends(get_interactor)):
    return read_messages(interactor, after_id)


@router.post("/messages", response_model=ChatMessageSchema)
def send_message(
    data: ChatSendRequest,
    member: ContactDto = Depends(require_server),
    interactor: ChatInteractor = Depends(get_interactor),
):
    # 보낸 사람은 키의 주인으로 정해지므로 다른 사람 이름으로 쓸 수 없다.
    return write_message(interactor, member, data.text)
