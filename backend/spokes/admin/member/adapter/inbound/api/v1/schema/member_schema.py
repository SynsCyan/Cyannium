from pydantic import BaseModel, Field


# /admin/members 요청·응답. 키는 프론트 components/admin/member/types.ts와 일치해야 한다.
class MemberSchema(BaseModel):
    id: str
    email: str
    name: str
    providers: list[str]
    created_at: str
    last_sign_in_at: str | None
    confirmed: bool
    banned: bool
    is_admin: bool


class MemberListSchema(BaseModel):
    members: list[MemberSchema]


class MemberLogSchema(BaseModel):
    id: int
    created_at: str
    actor_email: str
    action: str
    target_email: str
    result: str


class MemberLogListSchema(BaseModel):
    logs: list[MemberLogSchema]


class MemberBanRequest(BaseModel):
    banned: bool


class MemberDeleteRequest(BaseModel):
    # 실수로 지우지 않도록 삭제할 회원의 이메일을 직접 입력받는다.
    confirm_email: str = Field(..., max_length=320)
