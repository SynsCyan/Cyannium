// GET /office/team 응답 구조. 키는 backend/spokes/workspace/office/.../schema/office_schema.py와 일치해야 한다.
export type TeamMember = { id: number; name: string; nickname: string; role: string };

export type TeamOffice = {
  team: string;
  channel: string;
  members: TeamMember[];
  me: number | null;
};

// 팀 채팅 글 하나. 이 화면에 있는 동안만 들고 있고 어디에도 저장하지 않는다.
export type ChatMessage = { id: string; senderId: number; text: string; at: number };

export const MAX_CHAT_LENGTH = 1000;

// 본인이 고를 수 있는 상태. 접속하지 않은 사람은 offline으로 보여 준다.
export const PRESENCE_STATUSES = ["online", "meeting", "away"] as const;
export type PresenceStatus = (typeof PRESENCE_STATUSES)[number];
export type SeatStatus = PresenceStatus | "offline";

export const SEAT_STATUS_INFO: Record<SeatStatus, { label: string; color: string }> = {
  online: { label: "접속", color: "#10B981" },
  meeting: { label: "회의 중", color: "#3B82F6" },
  away: { label: "자리 비움", color: "#F59E0B" },
  offline: { label: "미접속", color: "#94A3B8" },
};

export function isPresenceStatus(value: unknown): value is PresenceStatus {
  return PRESENCE_STATUSES.includes(value as PresenceStatus);
}
