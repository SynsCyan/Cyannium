from datetime import datetime, timedelta

from ..constants.game_constants import KST, REPORT_END, REPORT_START


class GameEntity:
    """지난밤 개발 보고의 업무 규칙."""

    @staticmethod
    def report_window(now: datetime) -> tuple[datetime, datetime]:
        """가장 최근에 끝난 밤. 아침 7시 전이면 그 전날 밤을 돌려준다."""
        today = now.astimezone(KST)
        end = datetime.combine(today.date(), REPORT_END, KST)
        if today < end:
            end -= timedelta(days=1)
        return datetime.combine(end.date() - timedelta(days=1), REPORT_START, KST), end

    @staticmethod
    def is_bug(item: dict) -> bool:
        """PR이 아니고 bug 라벨이 붙은 이슈만 버그로 본다."""
        return "pull_request" not in item and any(label["name"].lower() == "bug" for label in item.get("labels", []))
