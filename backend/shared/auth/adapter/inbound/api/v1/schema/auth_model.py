from pydantic import BaseModel


# GET /me 응답. 키는 프론트 AuthSync와 일치해야 한다.
class AuthUser(BaseModel):
    id: str
    email: str
    is_admin: bool
