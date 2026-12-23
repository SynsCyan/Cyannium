from abc import ABC, abstractmethod

from ..dtos.member_dto import MemberDto, MemberLogDto


class MemberNotFoundError(Exception):
    """가입한 회원이 아니다."""


class MemberGatewayError(Exception):
    """Supabase와 주고받지 못했다. 문구는 화면에 그대로 보여 준다."""


class MemberRepositoryPort(ABC):
    """회원 저장소. 관리자만 쓴다."""

    @abstractmethod
    def list_members(self) -> list[MemberDto]: ...

    @abstractmethod
    def get_member(self, member_id: str) -> MemberDto: ...

    @abstractmethod
    def set_banned(self, member_id: str, banned: bool) -> None: ...

    @abstractmethod
    def delete_member(self, member_id: str) -> None: ...

    @abstractmethod
    def list_logs(self, limit: int) -> list[MemberLogDto]: ...

    @abstractmethod
    def start_log(self, actor_email: str, action: str, member: MemberDto) -> int: ...

    @abstractmethod
    def finish_log(self, log_id: int, result: str) -> None: ...
