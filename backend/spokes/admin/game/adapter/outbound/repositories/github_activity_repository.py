import re

import httpx

from ....use_cases.ports.repository_activity_port import ActivityGatewayError, RepositoryActivityPort

TIMEOUT = 10.0
PAGE_SIZE = 100
NAME_PATTERN = r"[A-Za-z0-9-]+/[A-Za-z0-9._-]+"


class GithubActivityRepository(RepositoryActivityPort):
    """GitHub 저장소를 읽는다. 공개 저장소는 토큰 없이도 되지만 한 시간에 읽을 수 있는 횟수가 적다."""

    def __init__(self, name: str, token: str):
        if not re.fullmatch(NAME_PATTERN, name):
            raise ActivityGatewayError("백엔드에 GAME_REPOSITORY(계정/저장소이름)를 설정해 주세요.")
        self.name = name
        self.token = token

    def list_commits(self, since: str, until: str) -> list[dict]:
        return self._get("commits", since=since, until=until, per_page=PAGE_SIZE)

    def list_updated(self, since: str) -> list[dict]:
        return self._get("issues", state="all", since=since, per_page=PAGE_SIZE)

    def list_open(self) -> list[dict]:
        return self._get("issues", state="open", per_page=PAGE_SIZE)

    def commit_state(self, sha: str) -> str:
        result = self._get(f"commits/{sha}/status")
        return result["state"] if result.get("total_count") else ""

    def _get(self, path: str, **params):
        headers = {"Accept": "application/vnd.github+json"}
        if self.token:
            headers["Authorization"] = f"Bearer {self.token}"
        try:
            response = httpx.get(
                f"https://api.github.com/repos/{self.name}/{path}", params=params, headers=headers, timeout=TIMEOUT
            )
        except httpx.RequestError as error:
            raise ActivityGatewayError("GitHub에 연결할 수 없음") from error
        if response.is_success:
            return response.json()
        if response.status_code == 409 and path == "commits":
            return []  # 커밋이 하나도 없는 새 저장소
        if response.status_code == 404:
            raise ActivityGatewayError("저장소가 없거나 볼 권한이 없음")
        if response.status_code in (403, 429):
            raise ActivityGatewayError("GitHub 조회 한도를 넘었거나 권한이 없음")
        raise ActivityGatewayError(f"GitHub 오류 {response.status_code}")
