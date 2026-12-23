import hmac

from spokes.admin.mail.use_cases.dtos.contact_dto import ContactDto
from spokes.workspace.office.use_cases.interactors.office_interactor import OfficeInteractor
from ..dtos.chat_message_dto import ChatMessageDto
from ..ports.chat_repository_port import ChatGatewayError, ChatRepositoryPort


class ChatInteractor:
    """팀 채팅. 우리 사이트의 팀원과, 키를 받은 팀원 서버가 같은 대화를 쓴다."""

    PAGE_SIZE = 100
    MAX_LENGTH = 2000
    MIN_KEY_LENGTH = 32

    def __init__(self, repository: ChatRepositoryPort, office: OfficeInteractor, server_keys: str):
        self.repository = repository
        self.office = office
        self.server_keys = server_keys

    def member_for_key(self, key: str) -> ContactDto:
        """TEAM_API_KEYS("이름:키,이름:키")에서 키의 주인을 찾는다. 짧은 키는 받지 않는다."""
        owner = ""
        for entry in self.server_keys.split(","):
            name, _, expected = (part.strip() for part in entry.partition(":"))
            if len(expected) >= self.MIN_KEY_LENGTH and hmac.compare_digest(expected.encode(), key.encode()):
                owner = name
        member = next((member for member in self.office.list_team() if owner and member.name == owner), None)
        if member is None:
            raise PermissionError("팀 서버 키가 올바르지 않습니다.")
        return member

    def list_messages(self, after_id: int | None) -> list[ChatMessageDto]:
        if after_id is None:
            return self.repository.list_latest(self.PAGE_SIZE)
        return self.repository.list_after(after_id, self.PAGE_SIZE)

    def send(self, sender: ContactDto, text: str) -> ChatMessageDto:
        body = text.strip()
        if not body:
            raise ValueError("보낼 내용을 입력해 주세요.")
        if len(body) > self.MAX_LENGTH:
            raise ValueError(f"한 번에 {self.MAX_LENGTH}자까지 보낼 수 있습니다.")
        message = self.repository.add(
            ChatMessageDto(
                sender_id=sender.id or 0,
                sender_name=sender.name,
                sender_nickname=self.office.nickname(sender.email),
                body=body,
            )
        )
        # 이미 저장했으므로 알림에 실패해도 보낸 것으로 본다. 화면은 잠시 뒤 스스로 다시 확인한다.
        try:
            self.repository.notify(self.office.channel_name())
        except ChatGatewayError as error:
            print(f"[CHAT] 새 글 알림 실패: {error}")
        return message
