from dataclasses import asdict
import os

from fastapi import APIRouter, Depends, HTTPException, Query

from shared.auth.adapter.inbound.api.v1.schema.auth_model import AuthUser
from shared.auth.use_cases.interactors.auth_interactor import require_user
from spokes.admin.mail.use_cases.dtos.contact_dto import ContactDto
from spokes.admin.mail.use_cases.ports.mail_repository_port import MailGatewayError
from spokes.workspace.office.adapter.inbound.api.v1.router.office_router import get_interactor as get_office
from spokes.workspace.office.use_cases.interactors.office_interactor import OfficeInteractor
from ......use_cases.interactors.chat_interactor import ChatInteractor
from ......use_cases.ports.chat_repository_port import ChatGatewayError
from .....outbound.repositories.chat_cipher import ChatCipher
from .....outbound.repositories.supabase_chat_repository import SupabaseChatRepository
from ..schema.chat_schema import ChatListSchema, ChatMessageSchema, ChatSendRequest

router = APIRouter(prefix="/office/chat")


def get_interactor(office: OfficeInteractor = Depends(get_office)) -> ChatInteractor:
    cipher = ChatCipher(os.getenv("CHAT_ENCRYPTION_KEY"))
    repository = SupabaseChatRepository(os.getenv("SUPABASE_URL"), os.getenv("SUPABASE_SECRET_KEY"), cipher)
    return ChatInteractor(repository, office, os.getenv("TEAM_API_KEYS", ""))


def require_member(user: AuthUser = Depends(require_user), office: OfficeInteractor = Depends(get_office)) -> ContactDto:
    """오피스를 볼 수 있고 자리가 있는 사람만 채팅을 쓴다."""
    try:
        members, me = office.get_team(user)
    except PermissionError as error:
        raise HTTPException(status_code=403, detail=str(error)) from error
    except MailGatewayError as error:
        raise HTTPException(status_code=502, detail=str(error)) from error
    member = next((member for member in members if member.id == me), None)
    if member is None:
        raise HTTPException(status_code=403, detail="자리가 있는 팀원만 채팅을 쓸 수 있습니다.")
    return member


def read_messages(interactor: ChatInteractor, after_id: int | None) -> ChatListSchema:
    try:
        return ChatListSchema(messages=[ChatMessageSchema(**asdict(item)) for item in interactor.list_messages(after_id)])
    except ChatGatewayError as error:
        raise HTTPException(status_code=502, detail=str(error)) from error


def write_message(interactor: ChatInteractor, sender: ContactDto, text: str) -> ChatMessageSchema:
    try:
        return ChatMessageSchema(**asdict(interactor.send(sender, text)))
    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error)) from error
    except ChatGatewayError as error:
        raise HTTPException(status_code=502, detail=str(error)) from error


@router.get("/messages", response_model=ChatListSchema, dependencies=[Depends(require_member)])
def list_messages(after_id: int | None = Query(None, ge=0), interactor: ChatInteractor = Depends(get_interactor)):
    return read_messages(interactor, after_id)


@router.post("/messages", response_model=ChatMessageSchema)
def send_message(
    data: ChatSendRequest,
    member: ContactDto = Depends(require_member),
    interactor: ChatInteractor = Depends(get_interactor),
):
    return write_message(interactor, member, data.text)
