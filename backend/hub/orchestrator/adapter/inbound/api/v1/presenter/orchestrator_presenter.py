from ..schema.orchestrator_schema import OrchestratorSchema


class OrchestratorPresenter:
    """에이전트 상태를 화면이 받는 형식으로 바꾼다."""

    @staticmethod
    def to_schema(agent: dict) -> OrchestratorSchema:
        return OrchestratorSchema(**agent)

    @classmethod
    def to_event(cls, agent: dict) -> str:
        """SSE 이벤트 하나. 에이전트 한 명의 상태를 담는다."""
        return f"data: {cls.to_schema(agent).model_dump_json()}\n\n"
