from collections.abc import Callable
from datetime import datetime, timezone

from ..ports.orchestrator_input_port import OrchestratorInputPort


class OrchestratorInteractor(OrchestratorInputPort):
    """PM. 지시를 읽고 담당 에이전트를 정한다.

    배정까지만 하고 메일 발송 같은 실제 작업은 실행하지 않는다. 새 지시를 받으면 이전 배정을 대신한다.
    DB를 쓰지 않고 현재 상태를 메모리에 둔다. 서버를 다시 켜면 사라지고, 서버가 여러 대면 서로 공유되지 않는다.
    """

    PM_ID = "agent_pm"
    # id와 역할은 프론트 components/admin/office/agents.ts와 일치해야 한다. (이름, 역할)
    AGENTS = {
        PM_ID: ("PM", "Orchestrator"),
        "agent_architect": ("아키텍트", "Architect"),
        "agent_dba": ("DBA", "Database Administrator"),
        "agent_operator": ("오퍼레이터", "Operator"),
        "agent_publisher": ("퍼블리셔", "Publisher"),
        "agent_devops": ("데브옵스", "DevOps Engineer"),
        "agent_dev": ("디벨로퍼", "Developer"),
        "agent_qa": ("QA", "Reviewer"),
        "agent_research": ("Research", "Researcher"),
        "agent_mail": ("Mail", "Mail Manager"),
        "agent_communicator": ("Communicator", "Team Contact"),
        "agent_game": ("Game", "Game Developer"),
    }

    def __init__(self, find_agents: Callable[[str], list[str]]):
        """find_agents는 지시를 맡을 에이전트 id를 고른다. 나중에 LLM 판단으로 바꿔 끼울 수 있다."""
        self.find_agents = find_agents
        self._agents = tuple(self._idle(agent_id) for agent_id in self.AGENTS)

    def list_agents(self) -> list[dict]:
        return list(self._agents)

    def submit_order(self, order: str) -> list[dict]:
        found = self.find_agents(order)
        assigned = [agent_id for agent_id in self.AGENTS if agent_id in found and agent_id != self.PM_ID]
        now = datetime.now(timezone.utc).isoformat()

        agents = []
        for agent_id in self.AGENTS:
            if agent_id == self.PM_ID:
                agents.append(self._pm(order, assigned, now))
            elif agent_id in assigned:
                agents.append(self._state(agent_id, "desk", "working", f"지시 받음: {order}", now, self.PM_ID))
            else:
                agents.append(self._idle(agent_id, now))
        # 통째로 바꾸므로 읽는 쪽이 반만 바뀐 상태를 보지 않는다.
        self._agents = tuple(agents)
        return agents

    def _pm(self, order: str, assigned: list[str], now: str) -> dict:
        if not assigned:
            message = f"담당을 찾지 못했습니다. 더 자세히 지시해 주세요: {order}"
            return self._state(self.PM_ID, "orchestrator", "error", message, now)
        names = ", ".join(self.AGENTS[agent_id][0] for agent_id in assigned)
        return self._state(self.PM_ID, "orchestrator", "done", f"{names}에게 배정: {order}", now)

    def _idle(self, agent_id: str, now: str | None = None) -> dict:
        zone = "orchestrator" if agent_id == self.PM_ID else "lounge"
        return self._state(agent_id, zone, "idle", "대기 중", now)

    def _state(
        self, agent_id: str, zone: str, status: str, message: str, now: str | None, connected_to: str | None = None
    ) -> dict:
        return dict(
            agent_id=agent_id,
            role=self.AGENTS[agent_id][1],
            zone=zone,
            status=status,
            message=message,
            updated_at=now,
            connected_to=connected_to,
        )
