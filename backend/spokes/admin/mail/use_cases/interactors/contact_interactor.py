import re
from dataclasses import replace

from ...domain.constants.mail_constants import EMAIL_PATTERN
from ..dtos.contact_dto import ContactDto, ImportResultDto
from ..ports.contact_repository_port import ContactRepositoryPort

MAX_TEXT = 100
MAX_IMPORT = 1000


class ContactInteractor:
    """주소록 목록·추가·수정·삭제와 CSV 가져오기. 이메일은 한 사람에 하나만 둔다."""

    def __init__(self, repository: ContactRepositoryPort):
        self.repository = repository

    def list_contacts(self) -> list[ContactDto]:
        return self.repository.list_contacts()

    def add_contact(self, contact: ContactDto) -> ContactDto:
        contact = self._clean(contact)
        if self._find_email(contact.email):
            raise ValueError(f"이미 주소록에 있는 이메일입니다: {contact.email}")
        return self.repository.create_contacts([contact])[0]

    def update_contact(self, contact: ContactDto) -> ContactDto:
        contact = self._clean(contact)
        same = self._find_email(contact.email)
        if same and same.id != contact.id:
            raise ValueError(f"이미 주소록에 있는 이메일입니다: {contact.email}")
        return self.repository.update_contact(contact)

    def delete_contact(self, contact_id: int) -> None:
        self.repository.delete_contact(contact_id)

    def import_contacts(self, contacts: list[ContactDto]) -> ImportResultDto:
        """이미 있거나 파일 안에서 겹치는 이메일은 건너뛴다. 잘못된 줄이 있으면 아무것도 넣지 않는다."""
        if len(contacts) > MAX_IMPORT:
            raise ValueError(f"한 번에 {MAX_IMPORT}명까지 가져올 수 있습니다.")
        existing = {contact.email.lower() for contact in self.repository.list_contacts()}
        new: list[ContactDto] = []
        skipped: list[str] = []
        for line, contact in enumerate(contacts, start=2):
            try:
                contact = self._clean(contact)
            except ValueError as error:
                raise ValueError(f"{line}번째 줄: {error}") from error
            if contact.email.lower() in existing:
                skipped.append(contact.email)
                continue
            existing.add(contact.email.lower())
            new.append(contact)
        self.repository.create_contacts(new)
        return ImportResultDto(added=len(new), skipped=tuple(skipped))

    def _find_email(self, email: str) -> ContactDto | None:
        return next((c for c in self.repository.list_contacts() if c.email.lower() == email.lower()), None)

    @staticmethod
    def _clean(contact: ContactDto) -> ContactDto:
        name = " ".join(contact.name.split())
        email = contact.email.strip()
        team = " ".join(contact.team.split())
        role = " ".join(contact.role.split())
        if not name:
            raise ValueError("이름을 입력해 주세요.")
        if len(email) > 320 or not re.fullmatch(EMAIL_PATTERN, email):
            raise ValueError(f"이메일 주소를 확인해 주세요: {email or '(비어 있음)'}")
        if max(len(name), len(team), len(role)) > MAX_TEXT:
            raise ValueError(f"이름·팀·역할은 {MAX_TEXT}자까지 쓸 수 있습니다.")
        return replace(contact, name=name, email=email, team=team, role=role)
