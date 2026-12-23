from pydantic import BaseModel


# GET /office/team 응답. 키는 프론트 components/office/types.ts와 일치해야 한다.
class OfficeMemberSchema(BaseModel):
    id: int
    name: str
    nickname: str
    role: str


class OfficeSchema(BaseModel):
    team: str
    # 접속 상태를 주고받는 실시간 채널 이름. 팀원에게만 알려 준다.
    channel: str
    members: list[OfficeMemberSchema]
    # 로그인한 사람의 자리. 관리자 자리의 사람이 주소록에 없으면 비어 있다.
    me: int | None
