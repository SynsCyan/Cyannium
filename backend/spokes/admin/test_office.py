import json

from fastapi import FastAPI
from fastapi.testclient import TestClient
from pydantic import ValidationError
import pytest

from spokes.admin.controller.office_controller import router
from spokes.admin.model.agent_state import AgentState
from spokes.admin.service.office_service import MOCK_STEPS, ROLES
from shared.auth.model.auth_model import AuthUser
from shared.auth.service.auth_service import require_admin, require_user

REQUIRED = {
    "agent_id": "agent_dev",
    "role": "Builder",
    "zone": "desk",
    "status": "working",
    "message": "작업 중",
}
URL = "/admin/office/stream"


class TestOffice:
    def setup_method(self):
        self.app = FastAPI()
        self.app.include_router(router)
        self.client = TestClient(self.app)

    def test_optional_fields(self):
        state = AgentState(**REQUIRED)
        assert (state.tool, state.updated_at, state.connected_to) == (None, None, None)

    @pytest.mark.parametrize("field", REQUIRED)
    def test_required_fields(self, field):
        with pytest.raises(ValidationError):
            AgentState(**{key: value for key, value in REQUIRED.items() if key != field})

    @pytest.mark.parametrize(("field", "value"), [("zone", "Desk"), ("status", "busy")])
    def test_unknown_values(self, field, value):
        with pytest.raises(ValidationError):
            AgentState(**{**REQUIRED, field: value})

    def test_stream(self):
        self.app.dependency_overrides[require_admin] = lambda: None
        # 예시를 한 바퀴 돌고 처음으로 돌아오는 것까지 확인한다.
        steps = len(MOCK_STEPS) + 1
        response = self.client.get(URL, params={"interval": 0.1, "steps": steps})

        assert response.status_code == 200
        assert response.headers["content-type"].startswith("text/event-stream")
        events = response.text.removesuffix("\n\n").split("\n\n")
        assert len(events) == steps * len(ROLES)
        states = []
        for event in events:
            name, data = event.split("\n")
            assert name == "event: agent_state"
            states.append(AgentState(**json.loads(data.removeprefix("data: "))))
        assert {state.agent_id for state in states} == set(ROLES)
        assert all(state.connected_to in {None, *ROLES} for state in states)
        assert [state.message for state in states[-4:]] == [
            state.message for state in states[:4]
        ]

    def test_login_required(self):
        assert self.client.get(URL, params={"steps": 1}).status_code == 401

    def test_admin_required(self):
        self.app.dependency_overrides[require_user] = lambda: AuthUser(
            id="1", email="user@example.com", is_admin=False
        )
        assert self.client.get(URL, params={"steps": 1}).status_code == 403

    def test_interval_limit(self):
        self.app.dependency_overrides[require_admin] = lambda: None
        assert self.client.get(URL, params={"interval": 0}).status_code == 422
