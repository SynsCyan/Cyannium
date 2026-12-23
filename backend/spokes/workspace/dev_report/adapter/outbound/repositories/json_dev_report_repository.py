from datetime import date
import json
from pathlib import Path

from ....domain.entities.dev_report import DevReport
from ....domain.vos.report_item_vo import ReportItemVo
from ....use_cases.ports.dev_report_repository_port import DevReportRepositoryPort

# 보고 한 장 = data/reports/YYYY-MM-DD.json 파일 하나. 아침 7시 보고도 같은 모양으로 파일을 더한다.
REPORT_DIR = Path(__file__).resolve().parents[3] / "data" / "reports"


class JsonDevReportRepository(DevReportRepositoryPort):

    def __init__(self, report_dir: Path = REPORT_DIR):
        self.report_dir = report_dir

    def list_reports(self) -> list[DevReport]:
        if not self.report_dir.is_dir():
            return []
        return [self._read(path) for path in sorted(self.report_dir.glob("*.json"))]

    def get_report(self, day: date) -> DevReport | None:
        path = self.report_dir / f"{day.isoformat()}.json"
        return self._read(path) if path.is_file() else None

    @staticmethod
    def _items(rows: list[dict]) -> tuple[ReportItemVo, ...]:
        return tuple(
            ReportItemVo(text=row["text"], commit=row.get("commit", ""), url=row.get("url", ""))
            for row in rows
        )

    def _read(self, path: Path) -> DevReport:
        data = json.loads(path.read_text(encoding="utf-8"))
        return DevReport(
            day=date.fromisoformat(data["date"]),
            title=data.get("title", ""),
            period=data.get("period", ""),
            done=self._items(data.get("done", [])),
            not_done=self._items(data.get("not_done", [])),
            next_steps=self._items(data.get("next", [])),
            source=data.get("source", "git"),
        )
