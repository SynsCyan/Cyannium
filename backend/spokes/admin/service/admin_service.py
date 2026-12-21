from datetime import datetime, timezone
import os

import httpx

from spokes.launcher.feature.service.feature_service import DATA_DIR
from ..model.admin_model import (
    EnvStatus,
    Member,
    MemberListResponse,
    ServerStatusResponse,
    UploadedFile,
)

# 한 번에 보여 줄 회원 수
MEMBER_LIMIT = 100

ENV_NAMES = [
    "SUPABASE_URL",
    "SUPABASE_PUBLISHABLE_KEY",
    "SUPABASE_SECRET_KEY",
    "ADMIN_EMAILS",
    "GOOGLE_MAPS_API_KEY",
]


def _env(name: str) -> str:
    return os.getenv(name, "").strip()


class AdminService:
    def get_members(self) -> MemberListResponse:
        url, key = _env("SUPABASE_URL").rstrip("/"), _env("SUPABASE_SECRET_KEY")
        if not url or not key:
            raise ValueError("백엔드에 SUPABASE_SECRET_KEY 환경변수를 등록해야 볼 수 있습니다.")
        try:
            response = httpx.get(
                f"{url}/auth/v1/admin/users",
                params={"page": 1, "per_page": MEMBER_LIMIT},
                headers={"apikey": key, "Authorization": f"Bearer {key}"},
                timeout=10.0,
            )
        except httpx.RequestError as error:
            raise ValueError("Supabase에 연결할 수 없습니다.") from error
        if response.status_code in (401, 403):
            raise ValueError("SUPABASE_SECRET_KEY가 올바르지 않습니다.")
        if response.status_code != 200:
            raise ValueError("회원 목록을 불러오지 못했습니다.")

        members = [
            Member(
                id=user["id"],
                email=user.get("email") or "",
                provider=(user.get("app_metadata") or {}).get("provider") or "",
                created_at=user["created_at"],
                last_sign_in_at=user.get("last_sign_in_at"),
            )
            for user in response.json()["users"]
        ]
        total = int(response.headers.get("x-total-count") or len(members))
        return MemberListResponse(total=total, members=members)

    def get_status(self) -> ServerStatusResponse:
        # 폴더가 아직 없으면 만들 수 있는지를 상위 폴더로 확인한다.
        folder = DATA_DIR if DATA_DIR.is_dir() else DATA_DIR.parent
        return ServerStatusResponse(
            supabase_ok=self._is_supabase_ok(),
            can_save_files=os.access(folder, os.W_OK),
            # 값은 내보내지 않고 등록 여부만 알린다.
            envs=[EnvStatus(name=name, is_set=bool(_env(name))) for name in ENV_NAMES],
        )

    @staticmethod
    def _is_supabase_ok() -> bool:
        try:
            response = httpx.get(
                f"{_env('SUPABASE_URL').rstrip('/')}/auth/v1/health",
                headers={"apikey": _env("SUPABASE_PUBLISHABLE_KEY")},
                timeout=5.0,
            )
        except (httpx.RequestError, httpx.UnsupportedProtocol):
            return False
        return response.status_code == 200

    def get_files(self) -> list[UploadedFile]:
        """피처 화면에서 저장한 파일을 최근 순서로 돌려준다."""
        if not DATA_DIR.is_dir():
            return []
        files = []
        for path in DATA_DIR.iterdir():
            if path.is_file() and not path.name.startswith("."):
                stat = path.stat()
                files.append(UploadedFile(
                    name=path.name,
                    size_bytes=stat.st_size,
                    modified_at=datetime.fromtimestamp(stat.st_mtime, timezone.utc),
                ))
        return sorted(files, key=lambda file: file.modified_at, reverse=True)
