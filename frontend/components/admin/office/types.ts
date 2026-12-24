// 키와 값은 backend/hub/orchestrator/.../schema/orchestrator_schema.py와 일치해야 한다.
export const ZONES = ["desk", "orchestrator", "meeting", "lounge"] as const;
export const STATUSES = [
  "idle",
  "working",
  "reviewing",
  "done",
  "error",
] as const;

export type Zone = (typeof ZONES)[number];
export type AgentStatus = (typeof STATUSES)[number];

export type AgentState = {
  agent_id: string;
  role: string;
  zone: Zone;
  status: AgentStatus;
  message: string;
  tool?: string | null;
  updated_at?: string | null;
  connected_to?: string | null;
};

export type OfficeMode = "simulation" | "sse";

export type Connection = {
  status: "closed" | "connecting" | "open" | "retrying" | "failed";
  message: string;
};

export type LogEntry = {
  id: number;
  at: string;
  text: string;
  // 에이전트와 관계없는 기록은 비워 둔다.
  agentId?: string;
  zone?: Zone;
  status?: AgentStatus;
};

export type Selection =
  | { kind: "agent"; agentId: string }
  | { kind: "zone"; zone: Zone };

export const ZONE_INFO: Record<
  Zone,
  { name: string; label: string; role: string }
> = {
  desk: {
    name: "Desk",
    label: "작업실",
    role: "코드 작성, 조사, 계획 수립처럼 각자 맡은 일을 하는 곳",
  },
  orchestrator: {
    name: "Orchestrator",
    label: "지휘실",
    role: "PM이 지시를 받아 담당을 정하는 곳",
  },
  meeting: {
    name: "Meeting",
    label: "협업·검토실",
    role: "결과를 공유하고 코드를 함께 검토하는 곳",
  },
  lounge: {
    name: "Lounge",
    label: "대기실",
    role: "다음 작업을 기다리는 곳",
  },
};

export const STATUS_INFO: Record<
  AgentStatus,
  { label: string; color: string }
> = {
  idle: { label: "대기", color: "#94A3B8" },
  working: { label: "작업 중", color: "#14B8A6" },
  reviewing: { label: "협업·검토", color: "#F59E0B" },
  done: { label: "완료", color: "#10B981" },
  error: { label: "오류", color: "#F97362" },
};

function isOneOf<T extends string>(
  values: readonly T[],
  value: unknown
): value is T {
  return values.includes(value as T);
}

function optionalText(value: unknown): string | null {
  return typeof value === "string" ? value : null;
}

// 서버가 보낸 값이 스키마와 다르면 null을 돌려준다.
export function parseAgentState(value: unknown): AgentState | null {
  if (typeof value !== "object" || value === null) return null;
  const data = value as Record<string, unknown>;
  if (
    typeof data.agent_id !== "string" ||
    data.agent_id === "" ||
    typeof data.role !== "string" ||
    typeof data.message !== "string" ||
    !isOneOf(ZONES, data.zone) ||
    !isOneOf(STATUSES, data.status)
  ) {
    return null;
  }
  return {
    agent_id: data.agent_id,
    role: data.role,
    zone: data.zone,
    status: data.status,
    message: data.message,
    tool: optionalText(data.tool),
    updated_at: optionalText(data.updated_at),
    connected_to: optionalText(data.connected_to),
  };
}
