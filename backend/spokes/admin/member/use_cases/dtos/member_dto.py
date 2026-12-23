from dataclasses import dataclass


@dataclass(frozen=True)
class MemberDto:
    """가입한 회원 한 명. 비밀번호나 토큰은 담지 않는다."""

    id: str
    email: str
    name: str
    providers: tuple[str, ...]
    created_at: str
    last_sign_in_at: str | None
    confirmed: bool
    banned: bool
    is_admin: bool = False


@dataclass(frozen=True)
class MemberLogDto:
    """관리자가 회원에게 한 일."""

    id: int
    created_at: str
    actor_email: str
    action: str
    target_email: str
    result: str
