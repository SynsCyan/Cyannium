import httpx

from ....use_cases.ports.invite_link_port import InviteExistsError, InviteLinkPort
from ....use_cases.ports.mail_repository_port import MailGatewayError

TIMEOUT = 15.0


class SupabaseInviteRepository(InviteLinkPort):
    """Supabase 관리자 API로 초대 토큰을 만든다. 메일은 Supabase가 아니라 우리가 Resend로 보낸다."""

    def __init__(self, url: str | None, secret_key: str | None):
        self.url = (url or "").strip().rstrip("/")
        self.secret_key = (secret_key or "").strip()

    def create_invite_token(self, email: str) -> str:
        if not self.url or not self.secret_key:
            raise MailGatewayError("가입 링크를 만들려면 backend/.env에 SUPABASE_URL과 SUPABASE_SECRET_KEY가 있어야 합니다.")
        try:
            response = httpx.post(
                f"{self.url}/auth/v1/admin/generate_link",
                headers={"apikey": self.secret_key, "Authorization": f"Bearer {self.secret_key}"},
                json={"type": "invite", "email": email},
                timeout=TIMEOUT,
            )
        except httpx.RequestError as error:
            raise MailGatewayError("인증 서버(Supabase)에 연결할 수 없습니다.") from error

        payload = response.json() if response.content else {}
        if response.is_success and payload.get("hashed_token"):
            return str(payload["hashed_token"])

        message = str(payload.get("msg") or payload.get("message") or payload.get("error_description") or "")
        code = str(payload.get("error_code") or "")
        print(f"[INVITE] Supabase generate_link 실패: {response.status_code} {code} {message}")
        if code == "email_exists" or "already" in message.lower():
            raise InviteExistsError(email)
        if response.status_code in (401, 403):
            raise MailGatewayError("Supabase secret 키가 올바르지 않습니다.")
        if response.status_code == 429:
            raise MailGatewayError("요청이 너무 많습니다. 잠시 후 다시 시도해 주세요.")
        raise MailGatewayError("가입 링크를 만들지 못했습니다. 잠시 후 다시 시도해 주세요.")
