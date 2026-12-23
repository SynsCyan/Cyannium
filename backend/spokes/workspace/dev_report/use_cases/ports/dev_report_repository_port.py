from abc import ABC, abstractmethod
from datetime import date

from ...domain.entities.dev_report import DevReport


class DevReportRepositoryPort(ABC):
    """개발 보고를 어디에 두든(파일·DB) 이 모양으로 꺼내 쓴다."""

    @abstractmethod
    def list_reports(self) -> list[DevReport]:
        """모든 보고를 돌려준다. 순서는 정하지 않는다."""

    @abstractmethod
    def get_report(self, day: date) -> DevReport | None:
        """그날 보고가 없으면 None."""
