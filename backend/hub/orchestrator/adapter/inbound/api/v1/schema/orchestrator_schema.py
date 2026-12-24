from typing import Annotated, Literal

from pydantic import BaseModel, StringConstraints


class OrderSchema(BaseModel):
    order: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=200)]


# 지시 응답과 SSE가 함께 쓴다. 키와 값은 프론트 components/admin/office/types.ts와 일치해야 한다.
class OrchestratorSchema(BaseModel):
    agent_id: str
    role: str
    zone: Literal["desk", "orchestrator", "meeting", "lounge"]
    status: Literal["idle", "working", "reviewing", "done", "error"]
    message: str
    tool: str | None = None
    updated_at: str | None = None
    connected_to: str | None = None
