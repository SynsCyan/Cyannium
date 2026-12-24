from collections.abc import Callable
from datetime import datetime, timezone

from ...domain.constants.game_constants import MAX_TODO
from ...domain.entities.game_entity import GameEntity
from ..dtos.dev_report_dto import DevReportDto, ReportItemDto
from ..ports.repository_activity_port import ActivityGatewayError, RepositoryActivityPort


class DevReportInteractor:
    """전날 저녁 6시부터 아침 7시까지(한국 시간)의 개발 보고를 만든다."""

    def __init__(self, repository: RepositoryActivityPort, name: str):
        self.repository = repository
        self.name = name

    def make_report(self, now: datetime) -> DevReportDto:
        start, end = GameEntity.report_window(now)
        since, until = self._utc(start), self._utc(end)
        unknown: list[str] = []
        commits = self._read("커밋", unknown, lambda: self.repository.list_commits(since, until))
        updated = self._read("바뀐 PR·이슈", unknown, lambda: self.repository.list_updated(since))
        opened = self._read("열린 PR·이슈", unknown, self.repository.list_open)

        def in_window(value: str | None) -> bool:
            return bool(value) and since <= value <= until

        working, broken = [], []
        activity = bool(commits)
        for item in updated:
            merged = (item.get("pull_request") or {}).get("merged_at")
            finished = item.get("state_reason") == "completed" and "pull_request" not in item
            if in_window(merged):
                working.append(self._item("합친 PR", item))
            elif finished and in_window(item.get("closed_at")):
                working.append(self._item("해결한 이슈", item))
            activity = activity or any(in_window(value) for value in (merged, item.get("closed_at"), item.get("created_at")))

        if commits:
            latest = commits[0]
            state = self._read("최신 커밋 검사", unknown, lambda: self.repository.commit_state(latest["sha"]))
            if state == "success":
                working.append(ReportItemDto("최신 커밋의 검사 통과", latest["html_url"]))
            elif state in ("failure", "error"):
                broken.append(ReportItemDto("최신 커밋의 검사 실패", latest["html_url"]))
            elif state == "pending":
                unknown.append("최신 커밋 검사(진행 중)")

        bugs = [item for item in opened if GameEntity.is_bug(item)]
        broken += [self._item("열린 버그", item) for item in bugs]
        todo = [
            self._item("검토할 PR" if "pull_request" in item else "이슈", item) for item in opened if item not in bugs
        ]
        return DevReportDto(
            repository=self.name,
            start=start.isoformat(),
            end=end.isoformat(),
            changed=activity,
            working=working,
            broken=broken,
            todo=todo[:MAX_TODO],
            commits=[
                ReportItemDto(f"{item['sha'][:7]} {item['commit']['message'].splitlines()[0]}", item["html_url"])
                for item in commits
            ],
            unknown=unknown,
        )

    @staticmethod
    def _utc(value: datetime) -> str:
        return value.astimezone(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")

    @staticmethod
    def _read(label: str, unknown: list[str], load: Callable):
        # 하나를 못 읽어도 나머지는 보고한다. 못 읽은 것은 추측하지 않고 이름을 남긴다.
        try:
            return load()
        except ActivityGatewayError as error:
            unknown.append(f"{label}({error})")
            return []

    @staticmethod
    def _item(kind: str, item: dict) -> ReportItemDto:
        return ReportItemDto(f"{kind} #{item['number']} {item['title']}", item["html_url"])
