from dataclasses import replace
import hashlib
import hmac

from shared.auth.adapter.inbound.api.v1.schema.auth_model import AuthUser
from spokes.admin.mail.use_cases.dtos.contact_dto import ContactDto
from spokes.admin.mail.use_cases.ports.contact_repository_port import ContactRepositoryPort


class OfficeInteractor:
    """팀 오피스. 주소록에서 우리 팀으로 등록된 사람과 관리자만 볼 수 있다."""

    TEAM = "4팀"
    # 여러 사람이 함께 쓰는 메일 도메인은 닉네임이 될 수 없다.
    SHARED_DOMAINS = {"gmail.com", "naver.com", "daum.net", "hanmail.net", "kakao.com", "nate.com", "outlook.com", "icloud.com"}

    def __init__(
        self,
        repository: ContactRepositoryPort,
        channel_secret: str,
        personal_emails: str = "",
        rooms: str = "",
        admin_name: str = "",
    ):
        """팀원 이름은 개인정보라 코드에 적지 않고 환경변수로 받는다.

        rooms: TEAM_ROOMS("이름:역할,이름:역할"). Room 1부터 차례대로 앉고, 주소록의 역할 대신 이 역할을 보여 준다.
        admin_name: TEAM_ADMIN_NAME. 관리자 계정(ADMIN_EMAILS)은 어느 것으로 로그인해도 이 사람의 자리에 앉는다.
        """
        self.repository = repository
        self.channel_secret = channel_secret
        self.personal_emails = personal_emails
        self.rooms = rooms
        self.admin_name = admin_name.strip()

    def list_team(self) -> list[ContactDto]:
        return self._arrange([contact for contact in self.repository.list_contacts() if contact.team == self.TEAM])

    def get_team(self, user: AuthUser) -> tuple[list[ContactDto], int | None]:
        """팀원 목록과 로그인한 사람의 id를 돌려준다. 볼 수 없는 사람이면 PermissionError를 낸다."""
        members = self.list_team()
        # 인증을 마치지 않은 이메일로는 팀원이 될 수 없다.
        email = user.email.strip().lower() if user.email_confirmed else ""
        me = next((member.id for member in members if email and email in self._login_emails(member)), None)
        if me is None and user.is_admin:
            me = next((member.id for member in members if member.name == self.admin_name), None)
        if me is None and not user.is_admin:
            raise PermissionError(f"{self.TEAM} 팀원만 볼 수 있는 화면입니다. 팀원이라면 관리자에게 주소록 등록을 요청해 주세요.")
        return members, me

    def _arrange(self, members: list[ContactDto]) -> list[ContactDto]:
        """정해진 방 순서로 세운다. 방이 정해지지 않은 사람은 뒤에 둔다."""
        roles: dict[str, str] = {}
        for entry in self.rooms.split(","):
            name, _, role = (part.strip() for part in entry.partition(":"))
            if name:
                roles[name] = role
        order = list(roles)
        members = [replace(member, role=roles.get(member.name) or member.role) for member in members]
        return sorted(members, key=lambda member: order.index(member.name) if member.name in roles else len(order))

    def _login_emails(self, member: ContactDto) -> set[str]:
        """주소록 이메일과 개인 이메일. 개인 이메일은 TEAM_PERSONAL_EMAILS("이름:이메일,이름:이메일")에 둔다."""
        emails = {member.email.strip().lower()}
        for entry in self.personal_emails.split(","):
            name, _, email = (part.strip() for part in entry.partition(":"))
            if email and name == member.name:
                emails.add(email.lower())
        return emails

    def nickname(self, email: str) -> str:
        """개인 메일 도메인의 앞부분을 닉네임으로 쓴다. 예: me@example.com → example"""
        domain = email.strip().lower().rpartition("@")[2]
        return "" if domain in self.SHARED_DOMAINS else domain.split(".")[0]

    def channel_name(self) -> str:
        """팀원이 아니면 추측할 수 없는 채널 이름을 만든다."""
        digest = hmac.new(self.channel_secret.encode(), f"office:{self.TEAM}".encode(), hashlib.sha256)
        return f"office-{digest.hexdigest()[:32]}"
