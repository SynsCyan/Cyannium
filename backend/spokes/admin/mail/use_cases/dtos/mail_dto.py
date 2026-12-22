from dataclasses import dataclass


@dataclass(frozen=True)
class AttachmentDto:
    """보낼 첨부파일."""

    filename: str
    content: bytes


@dataclass(frozen=True)
class MailDto:
    """관리자가 보낼 메일. 검증은 MailInteractor가 맡는다."""

    to: str
    subject: str
    body: str
    attachments: tuple[AttachmentDto, ...] = ()
    # 답장할 메일의 Message-ID. 있으면 받는 사람 메일함에서 같은 대화로 묶인다.
    in_reply_to: str | None = None


@dataclass(frozen=True)
class ReceivedAttachmentDto:
    id: str
    filename: str
    content_type: str
    size: int
    # 잠시 동안만 쓸 수 있는 다운로드 주소. 목록에서는 비어 있다.
    download_url: str | None = None


@dataclass(frozen=True)
class ReceivedMailDto:
    """받은 메일. 목록에서는 본문(text, html)이 비어 있다."""

    id: str
    sender: str
    to: tuple[str, ...]
    subject: str
    received_at: str
    message_id: str
    attachments: tuple[ReceivedAttachmentDto, ...] = ()
    cc: tuple[str, ...] = ()
    reply_to: tuple[str, ...] = ()
    text: str | None = None
    html: str | None = None


@dataclass(frozen=True)
class InboxPageDto:
    mails: tuple[ReceivedMailDto, ...]
    # 다음 페이지를 부를 때 넘길 값. 마지막 페이지면 None이다.
    next_cursor: str | None
