from pydantic import BaseModel, Field

from spokes.workspace.office.adapter.inbound.api.v1.schema.office_schema import OfficeSchema


# 채팅 요청·응답. 키는 프론트 components/office/types.ts, docs/team-api.md와 일치해야 한다.
class ChatMessageSchema(BaseModel):
    id: int
    created_at: str
    sender_id: int
    sender_name: str
    sender_nickname: str
    body: str


class ChatListSchema(BaseModel):
    messages: list[ChatMessageSchema]


class ChatSendRequest(BaseModel):
    text: str = Field(..., max_length=4000)


class TeamServerOfficeSchema(OfficeSchema):
    """팀원 서버가 접속 상태 채널에 들어갈 때 필요한 값. 공개해도 되는 키만 담는다."""

    supabase_url: str
    supabase_publishable_key: str
