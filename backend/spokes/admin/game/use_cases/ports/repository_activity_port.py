from abc import ABC, abstractmethod


class ActivityGatewayError(Exception):
    """저장소 기록을 읽지 못했다. 문구는 화면에 그대로 보여 준다."""


class RepositoryActivityPort(ABC):
    """개발 보고에 쓸 저장소 기록. 읽기만 한다. 시각은 ISO 8601(UTC)이다."""

    @abstractmethod
    def list_commits(self, since: str, until: str) -> list[dict]: ...

    @abstractmethod
    def list_updated(self, since: str) -> list[dict]:
        """since 뒤에 바뀐 이슈와 PR."""

    @abstractmethod
    def list_open(self) -> list[dict]:
        """지금 열려 있는 이슈와 PR."""

    @abstractmethod
    def commit_state(self, sha: str) -> str:
        """커밋의 검사 결과. success, failure, error, pending 가운데 하나이고 검사가 없으면 빈 문자열이다."""
