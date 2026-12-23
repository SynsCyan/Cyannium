from pydantic import BaseModel, Field


class MailAttachmentResponse(BaseModel):
    id: str
    filename: str
    content_type: str
    size: int
    # 상세 화면에서만 채운다. 잠시 뒤 만료된다.
    download_url: str | None = None


# GET /admin/mail/inbox 의 메일 한 통 (본문 없음)
class MailSummaryResponse(BaseModel):
    id: str
    sender: str
    to: list[str]
    subject: str
    received_at: str
    attachment_count: int


class InboxResponse(BaseModel):
    mails: list[MailSummaryResponse]
    # 다음 페이지를 부를 때 ?after=로 넘긴다. 마지막 페이지면 null이다.
    next_cursor: str | None


# GET /admin/mail/inbox/{mail_id}
class MailDetailResponse(BaseModel):
    id: str
    sender: str
    to: list[str]
    cc: list[str]
    reply_to: list[str]
    subject: str
    received_at: str
    message_id: str
    text: str | None
    html: str | None
    attachments: list[MailAttachmentResponse]


# POST /admin/mail/send
class SendMailResponse(BaseModel):
    ok: bool
    id: str
    message: str


# POST /admin/mail/invite
class InviteRequest(BaseModel):
    email: str = Field(..., max_length=320)
