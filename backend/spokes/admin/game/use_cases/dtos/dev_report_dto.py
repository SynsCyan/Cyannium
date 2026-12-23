from dataclasses import dataclass, field


@dataclass(frozen=True)
class ReportItemDto:
    text: str
    url: str


@dataclass(frozen=True)
class DevReportDto:
    """지난밤 개발 보고. GitHub에서 확인한 것만 담고, 못 읽은 것은 unknown에 적는다."""

    repository: str
    start: str
    end: str
    changed: bool
    working: list[ReportItemDto] = field(default_factory=list)
    broken: list[ReportItemDto] = field(default_factory=list)
    todo: list[ReportItemDto] = field(default_factory=list)
    commits: list[ReportItemDto] = field(default_factory=list)
    unknown: list[str] = field(default_factory=list)
