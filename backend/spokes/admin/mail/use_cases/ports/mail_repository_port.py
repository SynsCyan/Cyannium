from abc import ABC, abstractmethod

from ..dtos.mail_dto import InboxPageDto, MailDto, ReceivedMailDto


class MailGatewayError(Exception):
    """메일 서비스(Resend)에 연결하지 못했거나 거절당했다. 메시지는 화면에 그대로 보여 줄 수 있다."""


class MailNotFoundError(Exception):
    """찾는 메일이 없다."""


class MailRepositoryPort(ABC):
    """메일을 실제로 보내고 받은 메일을 읽어 오는 바깥 서비스."""

    @abstractmethod
    def list_received(self, limit: int, after: str | None = None) -> InboxPageDto:
        """받은 메일을 최신순으로 limit통 읽는다. after는 이전 페이지 마지막 메일의 ID다."""

    @abstractmethod
    def get_received(self, mail_id: str) -> ReceivedMailDto:
        """받은 메일 한 통을 본문과 첨부파일 다운로드 주소까지 읽는다."""

    @abstractmethod
    def send(self, mail: MailDto, sender: str, reply_to: str) -> str:
        """메일을 보내고 보낸 메일의 ID를 돌려준다."""
