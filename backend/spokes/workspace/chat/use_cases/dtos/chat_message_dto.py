from dataclasses import dataclass


@dataclass(frozen=True)
class ChatMessageDto:
    """채팅 글 하나. id와 created_at은 저장할 때 정해진다."""

    sender_id: int
    sender_name: str
    sender_nickname: str
    body: str
    id: int = 0
    created_at: str = ""
