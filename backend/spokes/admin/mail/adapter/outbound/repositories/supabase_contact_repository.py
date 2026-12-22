import httpx

from ....use_cases.dtos.contact_dto import ContactDto
from ....use_cases.ports.contact_repository_port import ContactNotFoundError, ContactRepositoryPort
from ....use_cases.ports.mail_repository_port import MailGatewayError

TIMEOUT = 15.0
TABLE = "users"
# 주소록에 필요한 열만 읽는다. password_hash 같은 열은 읽지 않는다.
COLUMNS = "id,name,email,team,role"


class SupabaseContactRepository(ContactRepositoryPort):
    """Supabase public.users 테이블을 주소록으로 쓴다. RLS를 우회하는 secret 키로 서버에서만 부른다."""

    def __init__(self, url: str | None, secret_key: str | None):
        self.url = (url or "").strip().rstrip("/")
        self.secret_key = (secret_key or "").strip()

    def list_contacts(self) -> list[ContactDto]:
        rows = self._request("GET", params={"select": COLUMNS, "order": "team.asc.nullslast,name.asc"})
        return [self._to_dto(row) for row in rows]

    def create_contacts(self, contacts: list[ContactDto]) -> list[ContactDto]:
        if not contacts:
            return []
        body = [self._to_row(contact) for contact in contacts]
        rows = self._request("POST", params={"select": COLUMNS}, json=body)
        return [self._to_dto(row) for row in rows]

    def update_contact(self, contact: ContactDto) -> ContactDto:
        rows = self._request("PATCH", params={"id": f"eq.{contact.id}", "select": COLUMNS}, json=self._to_row(contact))
        if not rows:
            raise ContactNotFoundError(contact.id)
        return self._to_dto(rows[0])

    def delete_contact(self, contact_id: int) -> None:
        rows = self._request("DELETE", params={"id": f"eq.{contact_id}", "select": "id"})
        if not rows:
            raise ContactNotFoundError(contact_id)

    def _request(self, method: str, **kwargs) -> list[dict]:
        if not self.url or not self.secret_key:
            raise MailGatewayError("주소록을 쓰려면 backend/.env에 SUPABASE_URL과 SUPABASE_SECRET_KEY가 있어야 합니다.")
        headers = {
            "apikey": self.secret_key,
            "Authorization": f"Bearer {self.secret_key}",
            # 바꾼 행을 돌려받는다.
            "Prefer": "return=representation",
        }
        try:
            response = httpx.request(method, f"{self.url}/rest/v1/{TABLE}", headers=headers, timeout=TIMEOUT, **kwargs)
        except httpx.RequestError as error:
            raise MailGatewayError("데이터베이스(Supabase)에 연결할 수 없습니다.") from error
        if response.is_success:
            return response.json() if response.content else []
        print(f"[CONTACT] Supabase {method} 실패: {response.status_code} {response.text[:300]}")
        if "42501" in response.text:
            raise MailGatewayError("서버(service_role)에 users 테이블 권한이 없습니다. Supabase에서 권한을 허용해 주세요.")
        if response.status_code in (401, 403):
            raise MailGatewayError("Supabase secret 키가 올바르지 않습니다.")
        raise MailGatewayError("주소록을 저장하지 못했습니다. 잠시 후 다시 시도해 주세요.")

    @staticmethod
    def _to_row(contact: ContactDto) -> dict:
        return {"name": contact.name, "email": contact.email, "team": contact.team or None, "role": contact.role or None}

    @staticmethod
    def _to_dto(row: dict) -> ContactDto:
        return ContactDto(
            id=int(row["id"]),
            name=row.get("name") or "",
            email=row.get("email") or "",
            team=row.get("team") or "",
            role=row.get("role") or "",
        )
