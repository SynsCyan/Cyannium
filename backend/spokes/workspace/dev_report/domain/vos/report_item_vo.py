from dataclasses import dataclass


@dataclass(frozen=True)
class ReportItemVo:
    """개발 보고 한 줄. 근거 커밋이 있으면 짧은 해시와 링크를 함께 둔다."""

    text: str
    commit: str = ""
    url: str = ""
