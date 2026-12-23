import os

from fastapi import APIRouter, Depends, File, Form, Header, HTTPException, Query, UploadFile

from shared.auth.use_cases.interactors.auth_interactor import require_admin
from ......domain.constants.mail_constants import MAX_ATTACHMENTS, MAX_MAIL_BYTES
from ......use_cases.dtos.mail_dto import AttachmentDto, MailDto
from ......use_cases.interactors.invite_interactor import InviteInteractor
from ......use_cases.interactors.mail_interactor import MailInteractor
from ......use_cases.ports.invite_link_port import InviteExistsError
from ......use_cases.ports.mail_repository_port import MailGatewayError, MailNotFoundError
from .....outbound.repositories.resend_mail_repository import ResendMailRepository
from .....outbound.repositories.supabase_invite_repository import SupabaseInviteRepository
from ..presenter.mail_presenter import MailPresenter
from ..schema.mail_schema import InboxResponse, InviteRequest, MailDetailResponse, SendMailResponse

router = APIRouter(prefix="/admin/mail", dependencies=[Depends(require_admin)])


def mail_repository() -> ResendMailRepository:
    # 키는 서버가 켜질 때 main.py가 읽은 .env에서 가져온다. .env를 바꾸면 서버를 다시 켜야 한다.
    return ResendMailRepository(
        send_api_key=os.getenv("RESEND_API_KEY"),
        inbox_api_key=os.getenv("RESEND_INBOX_API_KEY"),
    )


def mail_addresses() -> tuple[str, str]:
    # 관리자 메일 주소. 받은편지함도 이 주소로 온 메일이고, 답장도 이 주소로 받는다.
    mailbox = os.getenv("ADMIN_MAILBOX", "").strip() or "hi@cyannium.com"
    sender = os.getenv("ADMIN_MAIL_FROM", "").strip() or f"CyanNium <{mailbox}>"
    return sender, mailbox


def get_interactor() -> MailInteractor:
    sender, mailbox = mail_addresses()
    return MailInteractor(mail_repository(), sender=sender, reply_to=mailbox)


def get_invite_interactor() -> InviteInteractor:
    sender, mailbox = mail_addresses()
    link_port = SupabaseInviteRepository(os.getenv("SUPABASE_URL"), os.getenv("SUPABASE_SECRET_KEY"))
    return InviteInteractor(link_port, mail_repository(), sender=sender, reply_to=mailbox)


def to_http_error(error: Exception) -> HTTPException:
    if isinstance(error, ValueError):
        return HTTPException(status_code=400, detail=str(error))
    if isinstance(error, MailNotFoundError):
        return HTTPException(status_code=404, detail="메일을 찾을 수 없습니다.")
    return HTTPException(status_code=502, detail=str(error))


@router.get("/inbox", response_model=InboxResponse)
def get_inbox(
    after: str | None = Query(default=None, max_length=100),
    interactor: MailInteractor = Depends(get_interactor),
):
    try:
        return MailPresenter.inbox(interactor.list_inbox(after))
    except (ValueError, MailNotFoundError, MailGatewayError) as error:
        raise to_http_error(error) from error


@router.get("/inbox/{mail_id}", response_model=MailDetailResponse)
def get_mail(mail_id: str, interactor: MailInteractor = Depends(get_interactor)):
    try:
        return MailPresenter.detail(interactor.get_mail(mail_id))
    except (ValueError, MailNotFoundError, MailGatewayError) as error:
        raise to_http_error(error) from error


@router.post("/send", response_model=SendMailResponse)
def send_mail(
    to: str = Form(..., max_length=320),
    subject: str = Form(..., max_length=500),
    body: str = Form(...),
    in_reply_to: str | None = Form(default=None, max_length=1000),
    files: list[UploadFile] = File(default_factory=list),
    interactor: MailInteractor = Depends(get_interactor),
):
    if len(files) > MAX_ATTACHMENTS:
        raise HTTPException(status_code=400, detail=f"첨부파일은 최대 {MAX_ATTACHMENTS}개까지 첨부할 수 있습니다.")
    attachments = []
    total = 0
    for upload in files:
        # 한도를 넘는 큰 파일을 끝까지 읽지 않도록 남은 만큼만 읽는다.
        content = upload.file.read(MAX_MAIL_BYTES - total + 1)
        total += len(content)
        if total > MAX_MAIL_BYTES:
            raise HTTPException(status_code=413, detail="첨부파일은 모두 합쳐 20MB까지 보낼 수 있습니다.")
        attachments.append(AttachmentDto(filename=upload.filename or "첨부파일", content=content))

    mail = MailDto(to=to, subject=subject, body=body, attachments=tuple(attachments), in_reply_to=in_reply_to)
    try:
        mail_id = interactor.send_mail(mail)
    except (ValueError, MailNotFoundError, MailGatewayError) as error:
        raise to_http_error(error) from error
    return SendMailResponse(ok=True, id=mail_id, message="메일을 보냈습니다.")


@router.post("/invite", response_model=SendMailResponse)
def send_invite(
    data: InviteRequest,
    origin: str | None = Header(default=None),
    interactor: InviteInteractor = Depends(get_invite_interactor),
):
    try:
        mail_id = interactor.send_invite(data.email, origin)
    except InviteExistsError as error:
        raise HTTPException(status_code=409, detail="이미 가입한 이메일입니다.") from error
    except (ValueError, MailNotFoundError, MailGatewayError) as error:
        raise to_http_error(error) from error
    return SendMailResponse(ok=True, id=mail_id, message=f"{data.email.strip()}로 가입 링크를 보냈습니다.")
