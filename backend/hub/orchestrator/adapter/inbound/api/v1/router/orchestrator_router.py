import asyncio
from collections.abc import AsyncIterator
from time import monotonic

from fastapi import APIRouter, Depends
from fastapi.responses import StreamingResponse

from shared.auth.use_cases.interactors.auth_interactor import require_admin
from ......use_cases.interactors.orchestrator_interactor import OrchestratorInteractor
from ......use_cases.ports.orchestrator_input_port import OrchestratorInputPort
from ....agent.orchestrator_intent_keywords import OrchestratorIntentKeywords
from ..presenter.orchestrator_presenter import OrchestratorPresenter
from ..schema.orchestrator_schema import OrchestratorSchema, OrderSchema

POLL_SECONDS = 0.5
HEARTBEAT_SECONDS = 15
# 연결을 주기적으로 끝내 화면이 다시 연결하게 한다. 그때마다 관리자인지 다시 확인하고,
# 열린 연결 때문에 서버 재시작이 오래 멈추는 일도 막는다.
STREAM_SECONDS = 55

router = APIRouter(prefix="/admin", dependencies=[Depends(require_admin)])

# 지시와 SSE가 같은 상태를 보도록 하나만 만든다.
interactor = OrchestratorInteractor(OrchestratorIntentKeywords().find_agents)


def get_interactor() -> OrchestratorInputPort:
    return interactor


async def stream_agents(use_case: OrchestratorInputPort) -> AsyncIterator[str]:
    """처음에는 전체 상태를, 그 뒤에는 바뀐 에이전트만 보낸다."""
    sent: dict[str, dict] = {}
    ends_at = monotonic() + STREAM_SECONDS
    last_sent_at = monotonic()
    while monotonic() < ends_at:
        for agent in use_case.list_agents():
            if sent.get(agent["agent_id"]) != agent:
                sent[agent["agent_id"]] = agent
                last_sent_at = monotonic()
                yield OrchestratorPresenter.to_event(agent)
        if monotonic() - last_sent_at >= HEARTBEAT_SECONDS:
            last_sent_at = monotonic()
            yield ": keep-alive\n\n"
        await asyncio.sleep(POLL_SECONDS)


@router.post("/orchestrator/orders", response_model=list[OrchestratorSchema])
def submit_order(data: OrderSchema, use_case: OrchestratorInputPort = Depends(get_interactor)):
    return [OrchestratorPresenter.to_schema(agent) for agent in use_case.submit_order(data.order)]


@router.get("/office/stream")
async def get_stream(use_case: OrchestratorInputPort = Depends(get_interactor)):
    return StreamingResponse(
        stream_agents(use_case),
        media_type="text/event-stream",
        headers={"Cache-Control": "no-cache", "X-Accel-Buffering": "no"},
    )
