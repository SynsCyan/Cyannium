// 홈 화면 오피스 미니맵에서 돌아가는 예시 시나리오(실제 에이전트와 연결되지 않은 연출용 데이터).

export type AgentId = "pm" | "dev" | "qa" | "res";
export type AgentStatus = "working" | "review" | "idle";

export const OFFICE_AGENTS: Record<AgentId, { label: string; role: string; color: string }> = {
  pm: { label: "PM", role: "오케스트레이터 (골댕이)", color: "#E5B769" },
  dev: { label: "DEV", role: "프론트/백엔드 구현", color: "#14B8A6" },
  qa: { label: "QA", role: "테스트 및 코드 검증", color: "#10B981" },
  res: { label: "RES", role: "문서 탐색 및 요약", color: "#0F766E" },
};

export const AGENT_IDS = Object.keys(OFFICE_AGENTS) as AgentId[];

export const STATUS_COLOR: Record<AgentStatus, string> = {
  working: "#14B8A6",
  review: "#F59E0B",
  idle: "#94A3B8",
};

type Scenario = {
  log: string;
  links: { from: AgentId; to: AgentId; color: string }[];
  pos: Record<AgentId, { x: number; y: number; st: AgentStatus }>;
};

export const OFFICE_SCENARIOS: Scenario[] = [
  {
    log: "[Step 1/4] PM → Dev: 오피스 미니맵 레이아웃 검증 요청",
    links: [{ from: "pm", to: "dev", color: "#14B8A6" }],
    pos: {
      pm: { x: 94, y: 80, st: "working" },
      dev: { x: 244, y: 80, st: "working" },
      qa: { x: 195, y: 201, st: "idle" },
      res: { x: 435, y: 201, st: "idle" },
    },
  },
  {
    log: "[Step 2/4] Dev & QA: Meeting에서 PR 코드 리뷰 진행 중",
    links: [{ from: "dev", to: "qa", color: "#F59E0B" }],
    pos: {
      pm: { x: 170, y: 128, st: "working" },
      dev: { x: 416, y: 90, st: "review" },
      qa: { x: 558, y: 90, st: "review" },
      res: { x: 435, y: 201, st: "idle" },
    },
  },
  {
    log: "[Step 3/4] Research → PM: FastAPI SSE 명세 브리핑 전달",
    links: [{ from: "res", to: "pm", color: "#F59E0B" }],
    pos: {
      pm: { x: 416, y: 90, st: "review" },
      dev: { x: 244, y: 80, st: "working" },
      qa: { x: 170, y: 128, st: "working" },
      res: { x: 558, y: 90, st: "review" },
    },
  },
  {
    log: "[Step 4/4] 전체 테스트(14/14) 통과 · Lounge 휴식 전환",
    links: [],
    pos: {
      pm: { x: 94, y: 80, st: "working" },
      dev: { x: 195, y: 201, st: "idle" },
      qa: { x: 280, y: 201, st: "idle" },
      res: { x: 435, y: 201, st: "idle" },
    },
  },
];

export const ZONES = [
  {
    name: "DESK",
    info: "DESK · 작업실: 활성 에이전트가 코드를 구현하고 테스트를 수행합니다.",
    rect: { x: 14, y: 14, width: 320, height: 142 },
    fill: "var(--office-desk)",
    furniture: [
      { x: 46, y: 64, width: 96, height: 32, rx: 6 },
      { x: 196, y: 64, width: 96, height: 32, rx: 6 },
      { x: 122, y: 114, width: 96, height: 28, rx: 6 },
    ],
  },
  {
    name: "MEETING",
    info: "MEETING · 협업실: 코드 리뷰, 스펙 브리핑, 이슈 논의를 진행합니다.",
    rect: { x: 348, y: 14, width: 278, height: 142 },
    fill: "var(--office-meeting)",
    furniture: [{ x: 436, y: 62, width: 102, height: 58, rx: 16 }],
  },
  {
    name: "LOUNGE",
    info: "LOUNGE · 대기실: 작업이 끝났거나 요청 대기 중인 에이전트가 휴식합니다.",
    rect: { x: 14, y: 168, width: 612, height: 64 },
    fill: "var(--office-lounge)",
    furniture: [
      { x: 140, y: 188, width: 110, height: 26, rx: 7 },
      { x: 380, y: 188, width: 110, height: 26, rx: 7 },
    ],
  },
];
