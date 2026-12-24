import type { AgentState } from "./types";

type Step = Pick<
  AgentState,
  "zone" | "status" | "message" | "tool" | "connected_to"
>;

export type Scenario = {
  title: string;
  description: string;
  agents: Record<string, Step>;
};

// Lounge → Desk → Meeting → Desk로 이어지고, 마지막 단계 다음에는 처음으로 돌아간다.
export const SCENARIOS: Scenario[] = [
  {
    title: "① 대기·준비",
    description: "작업을 맡을 에이전트는 Lounge에서 대기하고, PM이 새 작업을 확인합니다.",
    agents: {
      agent_pm: { zone: "orchestrator", status: "working", message: "새 작업 확인 중", tool: "Router" },
      agent_dev: { zone: "lounge", status: "idle", message: "대기 중" },
      agent_qa: { zone: "lounge", status: "idle", message: "대기 중" },
      agent_research: { zone: "lounge", status: "idle", message: "커피 한 잔" },
    },
  },
  {
    title: "② 요청 분석",
    description: "PM이 계획을 세우고, Research가 SSE 명세를 조사합니다.",
    agents: {
      agent_pm: { zone: "orchestrator", status: "working", message: "작업 계획 수립", tool: "Planner" },
      agent_dev: { zone: "lounge", status: "idle", message: "명세 확정 대기" },
      agent_qa: { zone: "lounge", status: "idle", message: "다음 작업 대기" },
      agent_research: { zone: "desk", status: "working", message: "SSE 명세 조사", tool: "Docs Search", connected_to: "agent_pm" },
    },
  },
  {
    title: "③ 기능 구현",
    description: "디벨로퍼가 구현하는 동안 Research가 PM에게 조사 결과를 설명합니다.",
    agents: {
      agent_pm: { zone: "meeting", status: "reviewing", message: "조사 결과 확인", tool: "Planner" },
      agent_dev: { zone: "desk", status: "working", message: "SSE 기능 구현 중", tool: "Editor" },
      agent_qa: { zone: "desk", status: "working", message: "테스트 작성 중", tool: "pytest" },
      agent_research: { zone: "meeting", status: "reviewing", message: "조사 결과 설명", tool: "Docs Search", connected_to: "agent_pm" },
    },
  },
  {
    title: "④ 리뷰·오류 발견",
    description: "디벨로퍼와 QA가 코드를 검토하다 재연결 오류를 발견합니다.",
    agents: {
      agent_pm: { zone: "meeting", status: "reviewing", message: "우선순위 조정", tool: "Planner" },
      agent_dev: { zone: "meeting", status: "reviewing", message: "변경 코드 설명", tool: "Git", connected_to: "agent_qa" },
      agent_qa: { zone: "meeting", status: "error", message: "재연결 오류 발견", tool: "pytest" },
      agent_research: { zone: "lounge", status: "idle", message: "추가 요청 대기" },
    },
  },
  {
    title: "⑤ 수정·재검증",
    description: "디벨로퍼가 오류를 고치고, QA가 바로 다시 테스트합니다.",
    agents: {
      agent_pm: { zone: "orchestrator", status: "working", message: "배포 항목 점검", tool: "Checklist" },
      agent_dev: { zone: "desk", status: "working", message: "재연결 오류 수정", tool: "Editor", connected_to: "agent_qa" },
      agent_qa: { zone: "desk", status: "working", message: "테스트 다시 실행", tool: "pytest" },
      agent_research: { zone: "lounge", status: "idle", message: "대기 중" },
    },
  },
  {
    title: "⑥ 완료",
    description: "테스트가 통과했습니다. 다음 작업이 오면 처음 단계로 돌아갑니다.",
    agents: {
      agent_pm: { zone: "orchestrator", status: "done", message: "결과 정리 완료", tool: "Router" },
      agent_dev: { zone: "desk", status: "done", message: "수정 완료", tool: "Git" },
      agent_qa: { zone: "desk", status: "done", message: "테스트 통과", tool: "pytest" },
      agent_research: { zone: "lounge", status: "idle", message: "대기 중" },
    },
  },
];
