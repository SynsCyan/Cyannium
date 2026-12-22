import base64
from dataclasses import replace

import httpx

from ....use_cases.dtos.mail_dto import (
    InboxPageDto,
    MailDto,
    ReceivedAttachmentDto,
    ReceivedMailDto,
)
from ....use_cases.ports.mail_repository_port import (
    MailGatewayError,
    MailNotFoundError,
    MailRepositoryPort,
)

API_URL = "https://api.resend.com"
TIMEOUT = 20.0


class ResendMailRepository(MailRepositoryPort):
    """Resend REST API로 메일을 보내고 받은 메일을 읽는다.

    키를 둘로 나눈다. send_api_key는 보내기 전용 키로 충분하고,
    inbox_api_key는 받은 메일을 읽을 수 있는 Full access 키여야 한다.
    """

    def __init__(self, send_api_key: str | None, inbox_api_key: str | None):
        self.send_api_key = (send_api_key or "").strip()
        self.inbox_api_key = (inbox_api_key or "").strip()

    # ---------- 받은 메일 ----------

    def list_received(self, limit: int, after: str | None = None) -> InboxPageDto:
        params: dict[str, str | int] = {"limit": limit}
        if after:
            params["after"] = after
        payload = self._request("GET", "/emails/receiving", self._inbox_key(), params=params)
        mails = tuple(self._to_mail(item) for item in payload.get("data", []))
        has_more = bool(payload.get("has_more")) and bool(mails)
        return InboxPageDto(mails=mails, next_cursor=mails[-1].id if has_more else None)

    def get_received(self, mail_id: str) -> ReceivedMailDto:
        key = self._inbox_key()
        payload = self._request("GET", f"/emails/receiving/{mail_id}", key)
        mail = self._to_mail(payload)
        if not mail.attachments:
            return mail
        # 다운로드 주소는 첨부파일 목록에만 있다.
        files = self._request("GET", f"/emails/receiving/{mail_id}/attachments", key)
        attachments = tuple(self._to_attachment(item) for item in files.get("data", []))
        return replace(mail, attachments=attachments)

    # ---------- 보내기 ----------

    def send(self, mail: MailDto, sender: str, reply_to: str) -> str:
        if not self.send_api_key:
            raise MailGatewayError("RESEND_API_KEY가 설정되지 않아 메일을 보낼 수 없습니다.")
        body: dict = {
            "from": sender,
            "to": [mail.to],
            "reply_to": reply_to,
            "subject": mail.subject,
            "text": mail.body,
        }
        if mail.attachments:
            body["attachments"] = [
                {"filename": item.filename, "content": base64.b64encode(item.content).decode("ascii")}
                for item in mail.attachments
            ]
        if mail.in_reply_to:
            message_id = mail.in_reply_to if mail.in_reply_to.startswith("<") else f"<{mail.in_reply_to}>"
            body["headers"] = {"In-Reply-To": message_id, "References": message_id}
        payload = self._request("POST", "/emails", self.send_api_key, json=body)
        return str(payload.get("id", ""))

    # ---------- 공통 ----------

    def _inbox_key(self) -> str:
        if not self.inbox_api_key:
            raise MailGatewayError(
                "받은편지함을 읽으려면 backend/.env에 RESEND_INBOX_API_KEY(Full access 키)를 설정해야 합니다."
            )
        return self.inbox_api_key

    def _request(self, method: str, path: str, key: str, **kwargs) -> dict:
        try:
            response = httpx.request(
                method,
                f"{API_URL}{path}",
                headers={"Authorization": f"Bearer {key}"},
                timeout=TIMEOUT,
                **kwargs,
            )
        except httpx.RequestError as error:
            raise MailGatewayError("메일 서버(Resend)에 연결할 수 없습니다.") from error

        payload = response.json() if response.content else {}
        if response.is_success:
            return payload
        message = str(payload.get("message") or "")
        # 자세한 원인은 서버 로그에만 남긴다.
        print(f"[MAIL] Resend {method} {path} 실패: {response.status_code} {message}")
        if response.status_code == 404:
            raise MailNotFoundError(path)
        if "restricted" in message.lower():
            raise MailGatewayError(
                "Resend API 키 권한이 부족합니다. 받은편지함에는 Full access 키(RESEND_INBOX_API_KEY)가 필요합니다."
            )
        if response.status_code in (401, 403):
            raise MailGatewayError("Resend API 키가 올바르지 않습니다.")
        if response.status_code == 422:
            raise MailGatewayError(f"메일 서버가 요청을 거절했습니다: {message}")
        if response.status_code == 429:
            raise MailGatewayError("요청이 너무 많습니다. 잠시 후 다시 시도해 주세요.")
        raise MailGatewayError("메일 서버(Resend)에서 오류가 났습니다. 잠시 후 다시 시도해 주세요.")

    @staticmethod
    def _to_attachment(item: dict) -> ReceivedAttachmentDto:
        return ReceivedAttachmentDto(
            id=str(item.get("id", "")),
            filename=item.get("filename") or "이름 없는 파일",
            content_type=item.get("content_type") or "application/octet-stream",
            size=int(item.get("size") or 0),
            download_url=item.get("download_url"),
        )

    @classmethod
    def _to_mail(cls, item: dict) -> ReceivedMailDto:
        return ReceivedMailDto(
            id=str(item.get("id", "")),
            sender=item.get("from") or "",
            to=tuple(item.get("to") or ()),
            subject=item.get("subject") or "(제목 없음)",
            received_at=item.get("created_at") or "",
            message_id=item.get("message_id") or "",
            attachments=tuple(cls._to_attachment(a) for a in item.get("attachments") or ()),
            cc=tuple(item.get("cc") or ()),
            reply_to=tuple(item.get("reply_to") or ()),
            text=item.get("text"),
            html=item.get("html"),
        )
