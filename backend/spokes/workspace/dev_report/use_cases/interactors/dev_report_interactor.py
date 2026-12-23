from datetime import date

from ...domain.entities.dev_report import DevReport
from ..ports.dev_report_repository_port import DevReportRepositoryPort


class DevReportInteractor:
    """게임 개발실(관리자 오피스)에 띄울 개발 보고를 날짜 최신순으로 꺼낸다."""

    MAX_LIMIT = 60

    def __init__(self, repository: DevReportRepositoryPort):
        self.repository = repository

    def list_reports(self, limit: int = 14) -> list[DevReport]:
        limit = max(1, min(limit, self.MAX_LIMIT))
        reports = sorted(self.repository.list_reports(), key=lambda report: report.day, reverse=True)
        return reports[:limit]

    def get_report(self, day: date) -> DevReport:
        report = self.repository.get_report(day)
        if report is None:
            raise LookupError(f"{day.isoformat()} 개발 보고가 없습니다.")
        return report
