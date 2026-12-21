export type Emblem = "pm" | "c" | "ni" | "um" | "mail" | "persona" | "plain";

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
  // 평면도에서 캐릭터를 누르면 상태 패널 대신 이 페이지로 이동한다.
  page?: string;
};

// 여기에 한 명을 추가하면 책상, 회의실 자리, 대기실 자리가 자동으로 늘어난다.
export const AGENTS: AgentProfile[] = [
  {
    id: "agent_pm",
    name: "PM",
    role: "Orchestrator",
    duty: "작업을 나누고 전체 진행을 지휘합니다.",
    emblem: "pm",
    meetingSeat: 0,
  },
  {
    id: "agent_dev",
    name: "Dev",
    role: "Builder",
    duty: "코드 생성, 파일 수정, 명령 실행을 맡습니다.",
    emblem: "c",
    meetingSeat: 2,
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
    meetingSeat: 4,
    links: [{ label: "이메일", href: "/admin/mail" }],
  },
  {
    id: "agent_persona",
    name: "Persona",
    role: "Persona Manager",
    duty: "사주처럼 캐릭터가 응답하는 페르소나 페이지를 관리합니다.",
    emblem: "persona",
    meetingSeat: 5,
    links: [{ label: "페르소나 관리", href: "/admin/persona" }],
    page: "/admin/persona",
  },
];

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
