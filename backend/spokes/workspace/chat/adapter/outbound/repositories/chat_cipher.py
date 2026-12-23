from cryptography.fernet import Fernet, InvalidToken, MultiFernet

from ....use_cases.ports.chat_repository_port import ChatGatewayError

# 암호화한 글 앞에 붙는 표시. 이 표시가 없는 글은 암호화를 시작하기 전에 저장한 글이다.
PREFIX = "enc:v1:"
UNREADABLE = "(암호를 풀 수 없는 글입니다)"


class ChatCipher:
    """저장할 채팅 글을 암호화하고, 읽은 글을 푼다.

    keys: CHAT_ENCRYPTION_KEY. 쉼표로 여러 개를 두면 첫 번째 키로 암호화하고, 푸는 것은 모든 키로 해 본다.
    키를 바꿀 때는 새 키를 맨 앞에 넣고 예전 키를 뒤에 남겨 둔다. 키를 잃어버리면 글을 되살릴 수 없다.
    """

    def __init__(self, keys: str | None):
        self.keys = [key.strip() for key in (keys or "").split(",") if key.strip()]

    def encrypt(self, text: str) -> str:
        return PREFIX + self._fernet().encrypt(text.encode()).decode()

    def decrypt(self, stored: str) -> str:
        if not stored.startswith(PREFIX):
            return stored
        fernet = self._fernet()
        try:
            return fernet.decrypt(stored[len(PREFIX):].encode()).decode()
        except InvalidToken:
            # 글 하나 때문에 대화 전체가 안 보이지 않게 한다.
            print("[CHAT] 암호를 풀 수 없는 글이 있습니다. CHAT_ENCRYPTION_KEY를 확인해 주세요.")
            return UNREADABLE

    def _fernet(self) -> MultiFernet:
        # 키가 없으면 평문으로 저장하지 않고 멈춘다.
        if not self.keys:
            raise ChatGatewayError("채팅을 쓰려면 백엔드에 CHAT_ENCRYPTION_KEY가 있어야 합니다.")
        try:
            return MultiFernet([Fernet(key) for key in self.keys])
        except ValueError as error:
            raise ChatGatewayError("CHAT_ENCRYPTION_KEY의 형식이 올바르지 않습니다.") from error
