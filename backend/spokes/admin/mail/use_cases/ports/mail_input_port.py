from abc import ABC, abstractmethod

from ..dtos.mail_dto import InboxPageDto, MailDto, ReceivedMailDto


class MailInputPort(ABC):
    """관리자 메일 화면이 쓰는 기능."""

    @abstractmethod
    def list_inbox(self, after: str | None = None) -> InboxPageDto:
        ...

    @abstractmethod
    def get_mail(self, mail_id: str) -> ReceivedMailDto:
        ...

    @abstractmethod
    def send_mail(self, mail: MailDto) -> str:
        ...
