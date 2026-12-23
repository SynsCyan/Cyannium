from dataclasses import dataclass, field
from datetime import date

from ..vos.report_item_vo import ReportItemVo


@dataclass(frozen=True)
class DevReport:
    """하루치 개발 보고. 아침 7시 보고와 같은 네 칸(되는 것·안 되는 것·다음 할 일·근거 커밋)으로 나눈다."""

    day: date
    title: str
    # 보고가 다루는 시간. 예: "12월 22일 18시 ~ 12월 23일 7시"
    period: str = ""
    done: tuple[ReportItemVo, ...] = field(default_factory=tuple)
    not_done: tuple[ReportItemVo, ...] = field(default_factory=tuple)
    next_steps: tuple[ReportItemVo, ...] = field(default_factory=tuple)
    # git: 커밋 기록으로 정리한 보고, routine: 아침 7시 보고가 쓴 보고
    source: str = "git"

    @property
    def commit_count(self) -> int:
        return sum(1 for item in self.done if item.commit)
