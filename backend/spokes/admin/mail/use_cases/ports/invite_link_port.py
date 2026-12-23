from abc import ABC, abstractmethod


class InviteExistsError(Exception):
    """이미 가입한 이메일이라 초대할 수 없다."""


class InviteLinkPort(ABC):
    """가입용 일회성 토큰을 만드는 인증 서버(Supabase)."""

    @abstractmethod
    def create_invite_token(self, email: str) -> str:
        """초대 토큰(token_hash)을 돌려준다. 계정은 이때 만들어지고, 비밀번호는 링크를 연 사람이 정한다."""
