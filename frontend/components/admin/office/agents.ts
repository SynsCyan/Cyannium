import type { AgentState, Zone } from "./types";

export type Emblem =
  | "pm"
  | "architect"
  | "dba"
  | "operator"
  | "publisher"
  | "devops"
  | "c"
  | "ni"
  | "um"
  | "mail"
  | "persona"
  | "talk"
  | "game"
  | "plain";

// 책상을 둘 수 있는 구역
export type HomeZone = Extract<Zone, "desk" | "orchestrator">;

export type AgentProfile = {
  id: string;
  name: string;
  role: string;
  duty: string;
  emblem: Emblem;
  // 회의실 자리. 0-1, 2-3처럼 짝이 되는 번호끼리 마주 본다. 없으면 배열 순서를 쓴다.
  meetingSeat?: number;
  // 상태 패널에 보여 줄 바로가기
  links?: { label: string; href: string }[];
  // 평면도에서 캐릭터를 누르면 말풍선이 커지며 보여 줄 내용
  panel?: "order" | "mail" | "digest" | "game";
  // 책상이 있는 구역. 없으면 Desk다.
  home?: HomeZone;
  // 어떤 단계나 상태에서도 자기 책상을 떠나지 않는다.
  alwaysAtHome?: boolean;
};

// 여기에 한 명을 추가하면 책상, 회의실 자리, 대기실 자리가 자동으로 늘어난다.
export const AGENTS: AgentProfile[] = [
  {
    id: "agent_pm",
    name: "PM",
    role: "Orchestrator",
    duty: "작업을 나누고 전체 진행을 지휘합니다.",
    emblem: "pm",
    home: "orchestrator",
    meetingSeat: 0,
    panel: "order",
  },
  {
    id: "agent_architect",
    name: "아키텍트",
    role: "Architect",
    duty: "시스템 구조와 기술 방향을 설계합니다.",
    emblem: "architect",
    alwaysAtHome: true,
  },
  {
    id: "agent_dba",
    name: "DBA",
    role: "Database Administrator",
    duty: "테이블 설계와 쿼리, 데이터 관리를 맡습니다.",
    emblem: "dba",
    alwaysAtHome: true,
  },
  {
    id: "agent_dev",
    name: "디벨로퍼",
    role: "Developer",
    duty: "코드 생성, 파일 수정, 명령 실행을 맡습니다.",
    emblem: "c",
    meetingSeat: 2,
  },
  {
    id: "agent_operator",
    name: "오퍼레이터",
    role: "Operator",
    duty: "서비스 운영과 장애 대응을 맡습니다.",
    emblem: "operator",
    alwaysAtHome: true,
  },
  {
    id: "agent_publisher",
    name: "퍼블리셔",
    role: "Publisher",
    duty: "화면 마크업과 스타일을 맡습니다.",
    emblem: "publisher",
    alwaysAtHome: true,
  },
  {
    id: "agent_devops",
    name: "데브옵스",
    role: "DevOps Engineer",
    duty: "배포 자동화와 인프라를 맡습니다.",
    emblem: "devops",
    alwaysAtHome: true,
  },
  {
    id: "agent_qa",
    name: "QA",
    role: "Reviewer",
    duty: "테스트 검증과 코드 리뷰를 맡습니다.",
    emblem: "ni",
    meetingSeat: 3,
  },
  {
    id: "agent_research",
    name: "Research",
    role: "Researcher",
    duty: "문서 탐색, 요약, 참고 자료 수집을 맡습니다.",
    emblem: "um",
    meetingSeat: 1,
  },
  {
    id: "agent_mail",
    name: "Mail",
    role: "Mail Manager",
    duty: "메일함 확인과 메일 발송을 맡습니다.",
    emblem: "mail",
    links: [{ label: "이메일", href: "/admin/mail" }],
    panel: "mail",
    alwaysAtHome: true,
  },
  {
    id: "agent_communicator",
    name: "Communicator",
    role: "Team Contact",
    duty: "메시지의 핵심만 정리해 전하고 팀 오피스로 안내합니다.",
    emblem: "talk",
    links: [
      { label: "팀 오피스", href: "/office" },
      { label: "페르소나 관리", href: "/admin/persona" },
    ],
    panel: "digest",
    alwaysAtHome: true,
  },
  {
    id: "agent_game",
    name: "Game",
    role: "Game Developer",
    duty: "게임 개발을 맡고, 지난밤 개발 보고를 정리합니다.",
    emblem: "game",
    links: [{ label: "게임 개발실", href: "/admin/game" }],
    panel: "game",
    alwaysAtHome: true,
  },
];

const HOMES = new Map(AGENTS.map((agent) => [agent.id, agent.home ?? "desk"]));
const HOME_ONLY = new Set(AGENTS.filter((agent) => agent.alwaysAtHome).map((agent) => agent.id));

export function homeOf(id: string): HomeZone {
  return HOMES.get(id) ?? "desk";
}

export function isHomeOnly(id: string): boolean {
  return HOME_ONLY.has(id);
}

// 책상은 자기 구역에만 있다. 다른 책상 구역이 들어오거나 자리를 떠날 수 없는 에이전트면 자기 자리에 둔다.
export function placeAtHome(agent: AgentState): AgentState {
  const home = homeOf(agent.agent_id);
  const stays = agent.zone === "meeting" || agent.zone === "lounge" ? isHomeOnly(agent.agent_id) : true;
  return stays && agent.zone !== home ? { ...agent, zone: home } : agent;
}

// 목록에 없는 에이전트가 SSE로 들어와도 기본 아이콘으로 보여 준다.
export function profilesFor(
  agents: Record<string, { role: string }>
): AgentProfile[] {
  const known = new Set(AGENTS.map((agent) => agent.id));
  const extras = Object.entries(agents)
    .filter(([id]) => !known.has(id))
    .map(([id, { role }]): AgentProfile => ({
      id,
      name: id.replace(/^agent_/, ""),
      role,
      duty: role,
      emblem: "plain",
    }));
  return [...AGENTS, ...extras];
}
