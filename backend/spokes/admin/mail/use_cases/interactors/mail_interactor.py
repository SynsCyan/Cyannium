import re
from pathlib import Path

from ...domain.constants.mail_constants import (
    ALLOWED_EXTENSIONS,
    EMAIL_PATTERN,
    ID_PATTERN,
    INBOX_PAGE_SIZE,
    MAX_ATTACHMENTS,
    MAX_BODY_LENGTH,
    MAX_MAIL_BYTES,
    MAX_SUBJECT_LENGTH,
)
from ..dtos.mail_dto import InboxPageDto, MailDto, ReceivedMailDto
from ..ports.mail_input_port import MailInputPort
from ..ports.mail_repository_port import MailNotFoundError, MailRepositoryPort


class MailInteractor(MailInputPort):
    """받은편지함 읽기와 메일 보내기. 입력이 잘못되면 ValueError를 낸다."""

    def __init__(self, repository: MailRepositoryPort, sender: str, reply_to: str):
        self.repository = repository
        self.sender = sender
        self.reply_to = reply_to

    def list_inbox(self, after: str | None = None) -> InboxPageDto:
        if after is not None and not re.fullmatch(ID_PATTERN, after):
            raise ValueError("페이지 정보가 올바르지 않습니다.")
        return self.repository.list_received(INBOX_PAGE_SIZE, after)

    def get_mail(self, mail_id: str) -> ReceivedMailDto:
        if not re.fullmatch(ID_PATTERN, mail_id):
            raise MailNotFoundError(mail_id)
        return self.repository.get_received(mail_id)

    def send_mail(self, mail: MailDto) -> str:
        to = mail.to.strip()
        subject = mail.subject.strip()
        body = mail.body.strip()
        if not re.fullmatch(EMAIL_PATTERN, to):
            raise ValueError("받는 사람 이메일 주소를 확인해 주세요.")
        if not subject or not body:
            raise ValueError("제목과 내용을 입력해 주세요.")
        if len(subject) > MAX_SUBJECT_LENGTH:
            raise ValueError(f"제목은 {MAX_SUBJECT_LENGTH}자까지 쓸 수 있습니다.")
        if len(body) > MAX_BODY_LENGTH:
            raise ValueError(f"내용은 {MAX_BODY_LENGTH:,}자까지 쓸 수 있습니다.")
        if len(mail.attachments) > MAX_ATTACHMENTS:
            raise ValueError(f"첨부파일은 최대 {MAX_ATTACHMENTS}개까지 첨부할 수 있습니다.")
        for attachment in mail.attachments:
            if Path(attachment.filename).suffix.lower() not in ALLOWED_EXTENSIONS:
                raise ValueError(f"지원하지 않는 첨부파일 형식입니다: {attachment.filename}")
        if sum(len(attachment.content) for attachment in mail.attachments) > MAX_MAIL_BYTES:
            raise ValueError("첨부파일은 모두 합쳐 20MB까지 보낼 수 있습니다.")
        # 줄바꿈이 섞인 Message-ID는 메일 헤더를 망가뜨릴 수 있어 받지 않는다.
        in_reply_to = (mail.in_reply_to or "").strip() or None
        if in_reply_to and not re.fullmatch(r"<?[^\s<>]{1,500}>?", in_reply_to):
            raise ValueError("답장할 메일 정보가 올바르지 않습니다.")

        cleaned = MailDto(to=to, subject=subject, body=body, attachments=mail.attachments, in_reply_to=in_reply_to)
        return self.repository.send(cleaned, self.sender, self.reply_to)
