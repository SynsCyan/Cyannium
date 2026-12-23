from dataclasses import replace

import httpx

from ....use_cases.dtos.chat_message_dto import ChatMessageDto
from ....use_cases.ports.chat_repository_port import ChatGatewayError, ChatRepositoryPort
from .chat_cipher import ChatCipher

TIMEOUT = 15.0
TABLE_PATH = "/rest/v1/team_chat_messages"
COLUMNS = "id,created_at,sender_id,sender_name,sender_nickname,body"


class SupabaseChatRepository(ChatRepositoryPort):
    """Supabase에 대화를 암호화해 저장하고 Realtime으로 새 글을 알린다. secret 키를 쓰므로 서버에서만 부른다."""

    def __init__(self, url: str | None, secret_key: str | None, cipher: ChatCipher):
        self.url = (url or "").strip().rstrip("/")
        self.secret_key = (secret_key or "").strip()
        self.cipher = cipher

    def list_latest(self, limit: int) -> list[ChatMessageDto]:
        response = self._request("GET", TABLE_PATH, params={"select": COLUMNS, "order": "id.desc", "limit": limit})
        return [self._to_message(row) for row in reversed(response.json())]

    def list_after(self, message_id: int, limit: int) -> list[ChatMessageDto]:
        params = {"select": COLUMNS, "id": f"gt.{message_id}", "order": "id.asc", "limit": limit}
        return [self._to_message(row) for row in self._request("GET", TABLE_PATH, params=params).json()]

    def add(self, message: ChatMessageDto) -> ChatMessageDto:
        row = {
            "sender_id": message.sender_id,
            "sender_name": message.sender_name,
            "sender_nickname": message.sender_nickname,
            "body": self.cipher.encrypt(message.body),
        }
        return self._to_message(self._request("POST", TABLE_PATH, params={"select": COLUMNS}, json=row).json()[0])

    def notify(self, channel: str) -> None:
        body = {"messages": [{"topic": channel, "event": "chat", "payload": {}}]}
        self._request("POST", "/realtime/v1/api/broadcast", json=body)

    def _to_message(self, row: dict) -> ChatMessageDto:
        message = ChatMessageDto(**row)
        return replace(message, body=self.cipher.decrypt(message.body))

    def _request(self, method: str, path: str, **kwargs) -> httpx.Response:
        if not self.url or not self.secret_key:
            raise ChatGatewayError("채팅을 쓰려면 백엔드에 SUPABASE_URL과 SUPABASE_SECRET_KEY가 있어야 합니다.")
        headers = {
            "apikey": self.secret_key,
            "Authorization": f"Bearer {self.secret_key}",
            "Prefer": "return=representation",
        }
        try:
            response = httpx.request(method, f"{self.url}{path}", headers=headers, timeout=TIMEOUT, **kwargs)
        except httpx.RequestError as error:
            raise ChatGatewayError("Supabase에 연결할 수 없습니다.") from error
        if response.is_success:
            return response
        print(f"[CHAT] Supabase {method} {path} 실패: {response.status_code} {response.text[:200]}")
        if response.status_code == 404:
            raise ChatGatewayError("대화를 저장할 표가 아직 없습니다. 관리자가 표를 만들면 쓸 수 있습니다.")
        raise ChatGatewayError("대화를 저장하거나 읽지 못했습니다. 잠시 후 다시 시도해 주세요.")
