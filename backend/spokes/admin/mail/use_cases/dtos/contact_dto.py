from dataclasses import dataclass


@dataclass(frozen=True)
class ContactDto:
    """주소록 한 사람. id는 새로 추가할 때 None이다."""

    name: str
    email: str
    team: str = ""
    role: str = ""
    id: int | None = None


@dataclass(frozen=True)
class ImportResultDto:
    added: int
    skipped: tuple[str, ...]
