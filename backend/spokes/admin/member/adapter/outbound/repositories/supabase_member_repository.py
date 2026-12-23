from datetime import datetime, timezone

import httpx

from ....use_cases.dtos.member_dto import MemberDto, MemberLogDto
from ....use_cases.ports.member_repository_port import MemberGatewayError, MemberNotFoundError, MemberRepositoryPort

TIMEOUT = 15.0
PAGE_SIZE = 200
MAX_PAGES = 25
LOG_TABLE = "member_admin_logs"
# 해제할 때까지 막는다(약 100년).
BAN_DURATION = "876000h"


class SupabaseMemberRepository(MemberRepositoryPort):
    """Supabase 관리자 API로 회원을 다룬다. secret 키를 쓰므로 서버에서만 부른다."""

    def __init__(self, url: str | None, secret_key: str | None):
        self.url = (url or "").strip().rstrip("/")
        self.secret_key = (secret_key or "").strip()

    def list_members(self) -> list[MemberDto]:
        members: list[MemberDto] = []
        for page in range(1, MAX_PAGES + 1):
            response = self._auth("GET", "", params={"page": page, "per_page": PAGE_SIZE})
            users = response.json().get("users") or []
            members += [self._to_member(user) for user in users]
            if len(users) < PAGE_SIZE:
                break
        return members

    def get_member(self, member_id: str) -> MemberDto:
        return self._to_member(self._auth("GET", f"/{member_id}").json())

    def set_banned(self, member_id: str, banned: bool) -> None:
        self._auth("PUT", f"/{member_id}", json={"ban_duration": BAN_DURATION if banned else "none"})

    def delete_member(self, member_id: str) -> None:
        self._auth("DELETE", f"/{member_id}")

    def list_logs(self, limit: int) -> list[MemberLogDto]:
        columns = "id,created_at,actor_email,action,target_email,result"
        rows = self._log("GET", params={"select": columns, "order": "id.desc", "limit": limit})
        return [MemberLogDto(**row) for row in rows]

    def start_log(self, actor_email: str, action: str, member: MemberDto) -> int:
        body = {"actor_email": actor_email, "action": action, "target_id": member.id, "target_email": member.email}
        return int(self._log("POST", params={"select": "id"}, json=body)[0]["id"])

    def finish_log(self, log_id: int, result: str) -> None:
        self._log("PATCH", params={"id": f"eq.{log_id}", "select": "id"}, json={"result": result})

    def _headers(self) -> dict[str, str]:
        return {"apikey": self.secret_key, "Authorization": f"Bearer {self.secret_key}"}

    def _request(self, method: str, path: str, headers: dict[str, str], **kwargs) -> httpx.Response:
        if not self.url or not self.secret_key:
            raise MemberGatewayError("회원을 관리하려면 백엔드에 SUPABASE_URL과 SUPABASE_SECRET_KEY가 있어야 합니다.")
        try:
            return httpx.request(method, f"{self.url}{path}", headers=headers, timeout=TIMEOUT, **kwargs)
        except httpx.RequestError as error:
            raise MemberGatewayError("Supabase에 연결할 수 없습니다.") from error

    def _auth(self, method: str, path: str, **kwargs) -> httpx.Response:
        response = self._request(method, f"/auth/v1/admin/users{path}", self._headers(), **kwargs)
        if response.is_success:
            return response
        print(f"[MEMBER] Supabase {method} 실패: {response.status_code}")
        if response.status_code == 404:
            raise MemberNotFoundError()
        if response.status_code in (401, 403):
            raise MemberGatewayError("Supabase secret 키가 올바르지 않습니다.")
        raise MemberGatewayError("회원 정보를 처리하지 못했습니다. 잠시 후 다시 시도해 주세요.")

    def _log(self, method: str, **kwargs) -> list[dict]:
        headers = {**self._headers(), "Prefer": "return=representation"}
        response = self._request(method, f"/rest/v1/{LOG_TABLE}", headers, **kwargs)
        if response.is_success:
            return response.json() if response.content else []
        print(f"[MEMBER] 기록 {method} 실패: {response.status_code} {response.text[:200]}")
        if response.status_code == 404:
            raise MemberGatewayError("관리 기록을 저장할 표가 아직 없습니다. 표를 만들기 전에는 정지·삭제를 할 수 없습니다.")
        raise MemberGatewayError("관리 기록을 저장하거나 읽지 못했습니다.")

    @staticmethod
    def _to_member(user: dict) -> MemberDto:
        metadata = user.get("user_metadata") or {}
        app_metadata = user.get("app_metadata") or {}
        banned_until = user.get("banned_until")
        return MemberDto(
            id=user["id"],
            email=user.get("email") or "",
            name=str(metadata.get("full_name") or metadata.get("name") or ""),
            providers=tuple(app_metadata.get("providers") or []),
            created_at=user["created_at"],
            last_sign_in_at=user.get("last_sign_in_at"),
            confirmed=bool(user.get("email_confirmed_at")),
            banned=bool(banned_until) and datetime.fromisoformat(banned_until) > datetime.now(timezone.utc),
        )
