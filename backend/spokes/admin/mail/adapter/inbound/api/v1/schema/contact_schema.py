from pydantic import BaseModel, Field


# /admin/mail/contacts 요청·응답. 키는 프론트 components/admin/mail/contacts와 일치해야 한다.
class ContactRequest(BaseModel):
    name: str = Field(..., max_length=200)
    email: str = Field(..., max_length=320)
    team: str = Field(default="", max_length=200)
    role: str = Field(default="", max_length=200)


class ContactResponse(ContactRequest):
    id: int


class ContactListResponse(BaseModel):
    contacts: list[ContactResponse]


class ContactImportRequest(BaseModel):
    contacts: list[ContactRequest] = Field(..., max_length=1000)


class ContactImportResponse(BaseModel):
    added: int
    skipped: list[str]
