from abc import ABC, abstractmethod

from ..dtos.chat_message_dto import ChatMessageDto


class ChatGatewayError(Exception):
    """대화를 저장하거나 읽지 못했다. 문구는 화면에 그대로 보여 준다."""


class ChatRepositoryPort(ABC):
    """채팅 저장소."""

    @abstractmethod
    def list_latest(self, limit: int) -> list[ChatMessageDto]:
        """최근 글을 오래된 순서로 돌려준다."""

    @abstractmethod
    def list_after(self, message_id: int, limit: int) -> list[ChatMessageDto]:
        """message_id 다음 글을 오래된 순서로 돌려준다."""

    @abstractmethod
    def add(self, message: ChatMessageDto) -> ChatMessageDto: ...

    @abstractmethod
    def notify(self, channel: str) -> None:
        """새 글이 있다고 화면들에 알린다. 글 내용은 보내지 않는다."""
