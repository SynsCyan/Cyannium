import os

from fastapi import APIRouter, Depends, HTTPException

from shared.auth.use_cases.interactors.auth_interactor import require_admin
from ......use_cases.dtos.contact_dto import ContactDto
from ......use_cases.interactors.contact_interactor import ContactInteractor
from ......use_cases.ports.contact_repository_port import ContactNotFoundError
from ......use_cases.ports.mail_repository_port import MailGatewayError
from .....outbound.repositories.supabase_contact_repository import SupabaseContactRepository
from ..schema.contact_schema import (
    ContactImportRequest,
    ContactImportResponse,
    ContactListResponse,
    ContactRequest,
    ContactResponse,
)

router = APIRouter(prefix="/admin/mail/contacts", dependencies=[Depends(require_admin)])


def get_interactor() -> ContactInteractor:
    return ContactInteractor(SupabaseContactRepository(os.getenv("SUPABASE_URL"), os.getenv("SUPABASE_SECRET_KEY")))


def to_dto(data: ContactRequest, contact_id: int | None = None) -> ContactDto:
    return ContactDto(id=contact_id, name=data.name, email=data.email, team=data.team, role=data.role)


def to_response(contact: ContactDto) -> ContactResponse:
    return ContactResponse(id=contact.id or 0, name=contact.name, email=contact.email, team=contact.team, role=contact.role)


def to_http_error(error: Exception) -> HTTPException:
    if isinstance(error, ValueError):
        return HTTPException(status_code=400, detail=str(error))
    if isinstance(error, ContactNotFoundError):
        return HTTPException(status_code=404, detail="주소록에 없는 사람입니다.")
    return HTTPException(status_code=502, detail=str(error))


ERRORS = (ValueError, ContactNotFoundError, MailGatewayError)


@router.get("", response_model=ContactListResponse)
def list_contacts(interactor: ContactInteractor = Depends(get_interactor)):
    try:
        return ContactListResponse(contacts=[to_response(c) for c in interactor.list_contacts()])
    except ERRORS as error:
        raise to_http_error(error) from error


@router.post("", response_model=ContactResponse)
def add_contact(data: ContactRequest, interactor: ContactInteractor = Depends(get_interactor)):
    try:
        return to_response(interactor.add_contact(to_dto(data)))
    except ERRORS as error:
        raise to_http_error(error) from error


@router.post("/import", response_model=ContactImportResponse)
def import_contacts(data: ContactImportRequest, interactor: ContactInteractor = Depends(get_interactor)):
    try:
        result = interactor.import_contacts([to_dto(item) for item in data.contacts])
    except ERRORS as error:
        raise to_http_error(error) from error
    return ContactImportResponse(added=result.added, skipped=list(result.skipped))


@router.put("/{contact_id}", response_model=ContactResponse)
def update_contact(contact_id: int, data: ContactRequest, interactor: ContactInteractor = Depends(get_interactor)):
    try:
        return to_response(interactor.update_contact(to_dto(data, contact_id)))
    except ERRORS as error:
        raise to_http_error(error) from error


@router.delete("/{contact_id}")
def delete_contact(contact_id: int, interactor: ContactInteractor = Depends(get_interactor)):
    try:
        interactor.delete_contact(contact_id)
    except ERRORS as error:
        raise to_http_error(error) from error
    return {"ok": True}
