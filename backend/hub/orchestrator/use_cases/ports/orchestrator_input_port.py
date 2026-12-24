from abc import ABC, abstractmethod


class OrchestratorInputPort(ABC):
    """관리자 오피스 화면이 쓰는 기능. 에이전트 상태의 키는 inbound의 OrchestratorSchema와 같다."""

    @abstractmethod
    def submit_order(self, order: str) -> list[dict]:
        """지시를 담당 에이전트에게 배정하고, 바뀐 뒤의 전체 상태를 돌려준다."""

    @abstractmethod
    def list_agents(self) -> list[dict]: ...
