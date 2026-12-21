import asyncio
from collections.abc import AsyncIterator
from datetime import datetime, timezone

from ..model.agent_state import AgentState

ROLES = {
    "agent_pm": "Orchestrator",
    "agent_dev": "Builder",
    "agent_qa": "Reviewer",
    "agent_research": "Researcher",
}

# 실제 에이전트를 연결하기 전까지 쓰는 예시. 값은 구역, 상태, 메시지, 도구, 연결 대상 순서다.
MOCK_STEPS: list[dict[str, tuple[str, str, str, str | None, str | None]]] = [
    {
        "agent_pm": ("desk", "working", "새 요청 확인 중", "Router", None),
        "agent_dev": ("lounge", "idle", "대기 중", None, None),
        "agent_qa": ("lounge", "idle", "대기 중", None, None),
        "agent_research": ("lounge", "idle", "대기 중", None, None),
    },
    {
        "agent_pm": ("desk", "working", "작업 나누는 중", "Planner", None),
        "agent_dev": ("desk", "working", "기능 구현 중", "Editor", None),
        "agent_qa": ("lounge", "idle", "다음 작업 대기", None, None),
        "agent_research": ("desk", "working", "자료 조사 중", "Docs Search", "agent_pm"),
    },
    {
        "agent_pm": ("desk", "working", "진행 상황 확인", "Planner", None),
        "agent_dev": ("meeting", "reviewing", "변경 내용 설명", "Git", "agent_qa"),
        "agent_qa": ("meeting", "reviewing", "코드 검토 중", "pytest", None),
        "agent_research": ("lounge", "idle", "대기 중", None, None),
    },
    {
        "agent_pm": ("desk", "done", "결과 정리 완료", "Router", None),
        "agent_dev": ("desk", "done", "수정 완료", "Git", None),
        "agent_qa": ("desk", "done", "테스트 통과", "pytest", None),
        "agent_research": ("lounge", "idle", "대기 중", None, None),
    },
]


class OfficeService:
    async def stream(self, interval: float, steps: int | None) -> AsyncIterator[str]:
        """예시 상태를 SSE 형식으로 차례대로 보낸다. steps가 없으면 연결이 끊길 때까지 반복한다."""
        sent = 0
        while steps is None or sent < steps:
            if sent:
                await asyncio.sleep(interval)
            for state in self._states(sent % len(MOCK_STEPS)):
                yield f"event: agent_state\ndata: {state.model_dump_json()}\n\n"
            sent += 1

    @staticmethod
    def _states(step: int) -> list[AgentState]:
        now = datetime.now(timezone.utc)
        return [
            AgentState(
                agent_id=agent_id,
                role=ROLES[agent_id],
                zone=zone,
                status=status,
                message=message,
                tool=tool,
                connected_to=connected_to,
                updated_at=now,
            )
            for agent_id, (zone, status, message, tool, connected_to) in MOCK_STEPS[
                step
            ].items()
        ]
