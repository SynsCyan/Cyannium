from abc import ABC, abstractmethod

from ..dtos.contact_dto import ContactDto


class ContactNotFoundError(Exception):
    """주소록에 없는 사람이다."""


class ContactRepositoryPort(ABC):
    """주소록 저장소. 관리자만 쓴다."""

    @abstractmethod
    def list_contacts(self) -> list[ContactDto]: ...

    @abstractmethod
    def create_contacts(self, contacts: list[ContactDto]) -> list[ContactDto]: ...

    @abstractmethod
    def update_contact(self, contact: ContactDto) -> ContactDto: ...

    @abstractmethod
    def delete_contact(self, contact_id: int) -> None: ...
