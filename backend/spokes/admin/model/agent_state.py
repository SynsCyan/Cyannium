from datetime import datetime
from typing import Literal

from pydantic import BaseModel, Field


# 키와 값은 프론트 components/admin/office/types.ts와 일치해야 한다.
class AgentState(BaseModel):
    """오피스 화면에 보여 줄 에이전트 한 명의 상태. SSE 이벤트 하나에 한 명씩 담는다."""

    agent_id: str = Field(min_length=1)
    role: str
    zone: Literal["desk", "meeting", "lounge"]
    status: Literal["idle", "working", "reviewing", "done", "error"]
    message: str

    tool: str | None = None
    updated_at: datetime | None = None
    connected_to: str | None = None
