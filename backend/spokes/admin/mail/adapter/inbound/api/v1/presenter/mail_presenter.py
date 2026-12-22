from ......use_cases.dtos.mail_dto import InboxPageDto, ReceivedAttachmentDto, ReceivedMailDto
from ..schema.mail_schema import (
    InboxResponse,
    MailAttachmentResponse,
    MailDetailResponse,
    MailSummaryResponse,
)


class MailPresenter:
    """유스케이스 결과(DTO)를 API 응답 형식으로 바꾼다."""

    @staticmethod
    def inbox(page: InboxPageDto) -> InboxResponse:
        return InboxResponse(
            mails=[
                MailSummaryResponse(
                    id=mail.id,
                    sender=mail.sender,
                    to=list(mail.to),
                    subject=mail.subject,
                    received_at=mail.received_at,
                    attachment_count=len(mail.attachments),
                )
                for mail in page.mails
            ],
            next_cursor=page.next_cursor,
        )

    @staticmethod
    def attachment(item: ReceivedAttachmentDto) -> MailAttachmentResponse:
        return MailAttachmentResponse(
            id=item.id,
            filename=item.filename,
            content_type=item.content_type,
            size=item.size,
            download_url=item.download_url,
        )

    @classmethod
    def detail(cls, mail: ReceivedMailDto) -> MailDetailResponse:
        return MailDetailResponse(
            id=mail.id,
            sender=mail.sender,
            to=list(mail.to),
            cc=list(mail.cc),
            reply_to=list(mail.reply_to),
            subject=mail.subject,
            received_at=mail.received_at,
            message_id=mail.message_id,
            text=mail.text,
            html=mail.html,
            attachments=[cls.attachment(item) for item in mail.attachments],
        )
