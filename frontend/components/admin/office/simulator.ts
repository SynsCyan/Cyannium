import { AGENTS, isDeskOnly } from "./agents";
import { SCENARIOS } from "./scenarios";
import {
  STATUS_INFO,
  ZONE_INFO,
  parseAgentState,
  type AgentState,
  type AgentStatus,
  type Connection,
  type LogEntry,
  type OfficeMode,
} from "./types";

const MAX_LOGS = 60;
// 지시를 받는 에이전트
const ORDER_AGENT_ID = "agent_pm";
const CLOSED: Connection = { status: "closed", message: "" };

export type OfficeState = {
  mode: OfficeMode;
  step: number;
  playing: boolean;
  speed: 1 | 2;
  agents: Record<string, AgentState>;
  logs: LogEntry[];
  connection: Connection;
  // PM에게 마지막으로 내린 지시
  order: string | null;
  // SSE로 마지막에 받은 값. 스키마와 달라도 확인할 수 있게 그대로 둔다.
  lastPayload: unknown;
};

// 시각(at)은 부르는 쪽에서 넘겨, 같은 입력이면 항상 같은 결과가 나오게 한다.
export type OfficeAction =
  | { type: "step"; step: number; at: string }
  | { type: "next"; at: string }
  | { type: "reset"; at: string }
  | { type: "toggle-playing" }
  | { type: "toggle-speed" }
  | { type: "mode"; mode: OfficeMode; at: string }
  | { type: "edit"; agentId: string; patch: Partial<AgentState>; at: string }
  | { type: "order"; order: string; at: string }
  // 서버의 PM이 지시를 배정한 결과
  | { type: "assigned"; order: string; payloads: unknown[]; at: string }
  | { type: "received"; payload: unknown; at: string }
  | { type: "connection"; connection: Connection; at: string };

function addLogs(logs: LogEntry[], entries: Omit<LogEntry, "id">[]): LogEntry[] {
  const firstId = (logs[0]?.id ?? 0) + 1;
  const added = entries.map((entry, index) => ({ ...entry, id: firstId + index }));
  return [...added.reverse(), ...logs].slice(0, MAX_LOGS);
}

function describe(agent: AgentState, at: string): Omit<LogEntry, "id"> {
  return {
    at,
    text: `${ZONE_INFO[agent.zone].name} · ${STATUS_INFO[agent.status].label} · ${agent.message}`,
    agentId: agent.agent_id,
    zone: agent.zone,
    status: agent.status,
  };
}

function isSame(a: AgentState | undefined, b: AgentState): boolean {
  return a?.zone === b.zone && a.status === b.status && a.message === b.message;
}

// 책상에 고정된 에이전트는 어떤 구역이 들어와도 데스크에 둔다.
function keepAtDesk(agent: AgentState): AgentState {
  return isDeskOnly(agent.agent_id) && agent.zone !== "desk" ? { ...agent, zone: "desk" } : agent;
}

function scenarioAgents(step: number, at?: string): Record<string, AgentState> {
  return Object.fromEntries(
    AGENTS.map(({ id, role }) => [
      id,
      keepAtDesk({
        agent_id: id,
        role,
        // 시나리오에 없는 에이전트는 대기실에 둔다.
        ...(SCENARIOS[step].agents[id] ?? {
          zone: "lounge",
          status: "idle",
          message: "대기 중",
        }),
        updated_at: at ?? null,
      }),
    ])
  );
}

function waitingAgents(): Record<string, AgentState> {
  return Object.fromEntries(
    AGENTS.map(({ id, role }) => [
      id,
      keepAtDesk({ agent_id: id, role, zone: "lounge", status: "idle", message: "수신 대기" }),
    ])
  );
}

function withAgents(
  state: OfficeState,
  agents: Record<string, AgentState>,
  at: string
): Pick<OfficeState, "agents" | "logs"> {
  const changed = Object.values(agents).filter(
    (agent) => !isSame(state.agents[agent.agent_id], agent)
  );
  return {
    agents,
    logs: addLogs(state.logs, changed.map((agent) => describe(agent, at))),
  };
}

export function createOffice(mode: OfficeMode): OfficeState {
  return {
    mode,
    step: 0,
    playing: false,
    speed: 1,
    agents: mode === "sse" ? waitingAgents() : scenarioAgents(0),
    logs: [],
    connection: CLOSED,
    order: null,
    lastPayload: null,
  };
}

// 상태 버튼을 누르면 구역과 메시지도 그 상태에 맞게 바꾼다.
export function presetFor(status: AgentStatus): Partial<AgentState> {
  switch (status) {
    case "idle":
      return { status, zone: "lounge", message: "대기 중", tool: null, connected_to: null };
    case "working":
      return { status, zone: "desk", message: "작업 진행 중" };
    case "reviewing":
      return { status, zone: "meeting", message: "함께 검토 중" };
    case "done":
      return { status, message: "작업 완료", connected_to: null };
    case "error":
      return { status, message: "오류 확인 필요" };
  }
}

export function officeReducer(
  state: OfficeState,
  action: OfficeAction
): OfficeState {
  switch (action.type) {
    case "step":
    case "next": {
      if (state.mode !== "simulation") return state;
      const step =
        action.type === "step" ? action.step : (state.step + 1) % SCENARIOS.length;
      return {
        ...state,
        step,
        ...withAgents(state, scenarioAgents(step, action.at), action.at),
      };
    }
    case "reset":
      return {
        ...createOffice(state.mode),
        connection: state.connection,
        logs: addLogs([], [{ at: action.at, text: "처음 상태로 되돌렸습니다." }]),
      };
    case "toggle-playing":
      return state.mode === "simulation"
        ? { ...state, playing: !state.playing }
        : state;
    case "toggle-speed":
      return { ...state, speed: state.speed === 1 ? 2 : 1 };
    case "mode":
      return state.mode === action.mode
        ? state
        : {
            ...createOffice(action.mode),
            logs: addLogs([], [
              {
                at: action.at,
                text:
                  action.mode === "sse"
                    ? "SSE 연동으로 바꿨습니다."
                    : "시뮬레이션으로 바꿨습니다.",
              },
            ]),
          };
    case "edit": {
      const current = state.agents[action.agentId];
      // SSE 연동 중에는 서버가 보낸 상태만 보여 준다.
      if (!current || state.mode !== "simulation") return state;
      const next = keepAtDesk({ ...current, ...action.patch, updated_at: action.at });
      return {
        ...state,
        ...withAgents(state, { ...state.agents, [action.agentId]: next }, action.at),
      };
    }
    case "order": {
      if (state.mode !== "simulation") return state;
      const pm: AgentState = {
        ...state.agents[ORDER_AGENT_ID],
        zone: "desk",
        status: "working",
        message: action.order,
        connected_to: null,
        updated_at: action.at,
      };
      return {
        ...state,
        order: action.order,
        ...withAgents(state, { ...state.agents, [ORDER_AGENT_ID]: pm }, action.at),
      };
    }
    case "assigned": {
      if (state.mode !== "sse") return state;
      const assigned = action.payloads.flatMap((payload) => {
        const parsed = parseAgentState(payload);
        return parsed ? [[parsed.agent_id, keepAtDesk(parsed)] as const] : [];
      });
      return {
        ...state,
        order: action.order,
        lastPayload: action.payloads,
        ...withAgents(state, { ...state.agents, ...Object.fromEntries(assigned) }, action.at),
      };
    }
    case "received": {
      if (state.mode !== "sse") return state;
      const parsed = parseAgentState(action.payload);
      if (!parsed) {
        return {
          ...state,
          lastPayload: action.payload,
          logs: addLogs(state.logs, [
            { at: action.at, text: "스키마와 맞지 않는 데이터를 받아 건너뛰었습니다." },
          ]),
        };
      }
      const agent = keepAtDesk(parsed);
      return {
        ...state,
        lastPayload: action.payload,
        ...withAgents(state, { ...state.agents, [agent.agent_id]: agent }, action.at),
      };
    }
    case "connection":
      if (state.mode !== "sse") return state;
      return {
        ...state,
        connection: action.connection,
        logs:
          action.connection.message === state.connection.message
            ? state.logs
            : addLogs(state.logs, [{ at: action.at, text: action.connection.message }]),
      };
  }
}
