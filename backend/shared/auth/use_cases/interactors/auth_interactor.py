import base64
from datetime import datetime, timezone
import json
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


def is_admin_email(email: str) -> bool:
    return email.strip().lower() in _admin_emails()


BANNED = "이용이 정지된 계정입니다. 관리자에게 문의해 주세요."


def _is_banned(user: dict) -> bool:
    banned_until = user.get("banned_until")
    return bool(banned_until) and datetime.fromisoformat(banned_until) > datetime.now(timezone.utc)


GOOGLE_BLOCKED = "구글 로그인은 허용된 계정만 사용할 수 있습니다. 가입 링크로 만든 계정은 이메일과 비밀번호로 로그인해 주세요."


def _google_login_emails() -> set[str]:
    """구글 로그인을 허용할 이메일. GOOGLE_LOGIN_EMAILS가 없으면 관리자 이메일(ADMIN_EMAILS)만 허용한다."""
    emails = os.getenv("GOOGLE_LOGIN_EMAILS", "").split(",")
    allowed = {email.strip().lower() for email in emails if email.strip()}
    return allowed or _admin_emails()


def _signed_in_with_google(token: str, user: dict) -> bool:
    """이번 로그인이 구글(OAuth)로 이뤄졌는지 본다. 토큰은 이미 Supabase가 확인했으므로 내용만 읽는다."""
    try:
        segment = token.split(".")[1]
        claims = json.loads(base64.urlsafe_b64decode(segment + "=" * (-len(segment) % 4)))
        methods = {item.get("method") for item in claims.get("amr") or [] if isinstance(item, dict)}
        if methods:
            return "oauth" in methods
    except (IndexError, ValueError):
        pass
    # 로그인 방법을 알 수 없으면, 구글로만 만든 계정인지로 판단한다.
    providers = (user.get("app_metadata") or {}).get("providers") or []
    return "google" in providers and "email" not in providers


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
    if response.status_code == 403 and "user_banned" in response.text:
        raise HTTPException(status_code=401, detail=BANNED)
    if response.status_code in (401, 403):
        raise HTTPException(status_code=401, detail="로그인이 만료되었습니다. 다시 로그인해 주세요.")
    if response.status_code != 200:
        raise HTTPException(status_code=503, detail="로그인을 확인할 수 없습니다.")

    user = response.json()
    # 정지하기 전에 받은 로그인 토큰도 바로 막는다.
    if _is_banned(user):
        raise HTTPException(status_code=401, detail=BANNED)
    email = user.get("email") or ""
    # 구글 로그인은 허용한 계정만 쓴다. 다른 사람은 가입 링크로 만든 계정으로 로그인해야 한다.
    if _signed_in_with_google(credentials.credentials, user) and email.lower() not in _google_login_emails():
        raise HTTPException(status_code=403, detail=GOOGLE_BLOCKED)
    # 인증을 마치지 않은 이메일로는 관리자가 될 수 없다.
    email_confirmed = bool(user.get("email_confirmed_at"))
    is_admin = email_confirmed and email.lower() in _admin_emails()
    return AuthUser(id=user["id"], email=email, email_confirmed=email_confirmed, is_admin=is_admin)


def require_admin(user: AuthUser = Depends(require_user)) -> AuthUser:
    """관리자가 아니면 403을 돌려준다."""
    if not user.is_admin:
        raise HTTPException(status_code=403, detail="관리자만 볼 수 있습니다.")
    return user
