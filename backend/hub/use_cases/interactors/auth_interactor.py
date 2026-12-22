import os

from fastapi import Depends, HTTPException
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
import httpx

from ...adapter.inbound.api.v1.schema.auth_model import AuthUser

bearer = HTTPBearer(auto_error=False)


def _admin_emails() -> set[str]:
    """관리자 이메일. ADMIN_EMAILS 환경변수에 쉼표로 구분해 지정하고, 없으면 관리자도 없다."""
    emails = os.getenv("ADMIN_EMAILS", "").split(",")
    return {email.strip().lower() for email in emails if email.strip()}


def require_user(
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer),
) -> AuthUser:
    """로그인 토큰을 Supabase에 확인한다. 로그인하지 않았으면 401을 돌려준다."""
    if credentials is None:
        raise HTTPException(status_code=401, detail="로그인이 필요합니다.")

    url = os.getenv("SUPABASE_URL", "").strip().rstrip("/")
    key = os.getenv("SUPABASE_PUBLISHABLE_KEY", "").strip()
    if not url or not key:
        raise HTTPException(status_code=500, detail="Supabase 환경 변수가 설정되지 않았습니다.")

    try:
        response = httpx.get(
            f"{url}/auth/v1/user",
            headers={"apikey": key, "Authorization": f"Bearer {credentials.credentials}"},
            timeout=10.0,
        )
    except httpx.RequestError as error:
        raise HTTPException(status_code=503, detail="로그인을 확인할 수 없습니다.") from error
    if response.status_code in (401, 403):
        raise HTTPException(status_code=401, detail="로그인이 만료되었습니다. 다시 로그인해 주세요.")
    if response.status_code != 200:
        raise HTTPException(status_code=503, detail="로그인을 확인할 수 없습니다.")

    user = response.json()
    email = user.get("email") or ""
    # 인증을 마치지 않은 이메일로는 관리자가 될 수 없다.
    is_admin = bool(user.get("email_confirmed_at")) and email.lower() in _admin_emails()
    return AuthUser(id=user["id"], email=email, is_admin=is_admin)


def require_admin(user: AuthUser = Depends(require_user)) -> AuthUser:
    """관리자가 아니면 403을 돌려준다."""
    if not user.is_admin:
        raise HTTPException(status_code=403, detail="관리자만 볼 수 있습니다.")
    return user
