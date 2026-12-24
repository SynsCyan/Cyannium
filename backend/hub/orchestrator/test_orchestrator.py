import asyncio
import json

from fastapi import FastAPI
from fastapi.testclient import TestClient
import pytest

from hub.orchestrator.adapter.inbound.agent.orchestrator_intent_keywords import OrchestratorIntentKeywords
from hub.orchestrator.adapter.inbound.api.v1.router import orchestrator_router
from hub.orchestrator.use_cases.interactors.orchestrator_interactor import OrchestratorInteractor
from shared.auth.adapter.inbound.api.v1.schema.auth_model import AuthUser
from shared.auth.use_cases.interactors.auth_interactor import require_admin, require_user


def make_interactor() -> OrchestratorInteractor:
    return OrchestratorInteractor(OrchestratorIntentKeywords().find_agents)


def make_client(user_dependency, user) -> TestClient:
    app = FastAPI()
    app.include_router(orchestrator_router.router)
    use_case = make_interactor()
    app.dependency_overrides[orchestrator_router.get_interactor] = lambda: use_case
    if user_dependency:
        app.dependency_overrides[user_dependency] = lambda: user
    return TestClient(app)


ORDERS = "/admin/orchestrator/orders"
ADMIN = AuthUser(id="1", email="admin@example.com", email_confirmed=True, is_admin=True)
MEMBER = AuthUser(id="2", email="member@example.com", email_confirmed=True, is_admin=False)


class TestOrchestrator:
    @pytest.mark.parametrize(
        ("order", "expected"),
        [
            ("받은 메일 확인해줘", ["agent_mail"]),
            ("지난밤 게임 개발  보고 정리해줘", ["agent_game"]),
            ("QA에게 맡겨줘", ["agent_qa"]),
            ("자료 조사해서 메일로 보내줘", ["agent_research", "agent_mail"]),
            ("DB 테이블 설계해줘", ["agent_architect", "agent_dba"]),
            ("디벨로퍼에게 맡겨줘", ["agent_dev"]),
            ("버그 고쳐줘", ["agent_dev"]),
            ("서버 배포해줘", ["agent_devops"]),
            ("운영 장애 확인", ["agent_operator"]),
            ("CSS 마크업 정리", ["agent_publisher"]),
            ("device 목록", []),
            ("안녕", []),
        ],
    )
    def test_find_agents(self, order, expected):
        assert OrchestratorIntentKeywords().find_agents(order) == expected

    def test_keywords_cover_every_agent(self):
        assert set(OrchestratorIntentKeywords.KEYWORDS) == set(OrchestratorInteractor.AGENTS) - {"agent_pm"}

    def test_new_order_replaces_previous(self):
        interactor = make_interactor()
        interactor.submit_order("메일 확인")
        interactor.submit_order("게임 확인")
        agents = {agent["agent_id"]: agent for agent in interactor.list_agents()}
        assert agents["agent_mail"]["status"] == "idle"
        assert agents["agent_game"]["status"] == "working"
        assert agents["agent_game"]["connected_to"] == "agent_pm"
        assert agents["agent_pm"]["status"] == "done"

    def test_only_pm_is_in_orchestrator_zone(self):
        interactor = make_interactor()
        for agents in (interactor.list_agents(), interactor.submit_order("DB 테이블과 메일 확인")):
            zones = {agent["agent_id"]: agent["zone"] for agent in agents}
            assert [agent_id for agent_id, zone in zones.items() if zone == "orchestrator"] == ["agent_pm"]
        assert zones["agent_mail"] == zones["agent_dba"] == "desk"

    def test_unknown_order_is_reported(self):
        agents = {agent["agent_id"]: agent for agent in make_interactor().submit_order("안녕")}
        assert agents.pop("agent_pm")["status"] == "error"
        assert all(agent["status"] == "idle" for agent in agents.values())

    def test_admin_only(self):
        for client, code in ((make_client(None, None), 401), (make_client(require_user, MEMBER), 403)):
            assert client.post(ORDERS, json={"order": "메일 확인"}).status_code == code
            assert client.get("/admin/office/stream").status_code == code

    def test_order_api(self):
        client = make_client(require_admin, ADMIN)
        response = client.post(ORDERS, json={"order": "  메일 확인  "})
        assert response.status_code == 200
        agents = {agent["agent_id"]: agent for agent in response.json()}
        assert agents["agent_mail"]["message"] == "지시 받음: 메일 확인"
        for order in ("   ", "가" * 201):
            assert client.post(ORDERS, json={"order": order}).status_code == 422

    def test_stream_sends_all_then_only_changes(self, monkeypatch):
        monkeypatch.setattr(orchestrator_router, "POLL_SECONDS", 0.01)
        monkeypatch.setattr(orchestrator_router, "STREAM_SECONDS", 0.5)
        interactor = make_interactor()

        async def collect():
            stream = orchestrator_router.stream_agents(interactor)
            first = [await anext(stream) for _ in interactor.AGENTS]
            # 대기 상태의 시각까지 같도록 한 명만 바꾼다.
            agents = interactor.list_agents()
            changed = interactor.submit_order("메일 확인")
            interactor._agents = tuple(
                new if new["agent_id"] == "agent_mail" else old for old, new in zip(agents, changed)
            )
            return first, [event async for event in stream]

        first, rest = asyncio.run(collect())
        assert {json.loads(event[6:])["agent_id"] for event in first} == set(interactor.AGENTS)
        assert [json.loads(event[6:])["status"] for event in rest] == ["working"]
