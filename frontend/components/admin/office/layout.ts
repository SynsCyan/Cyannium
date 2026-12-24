import { homeOf, isHomeOnly, type AgentProfile, type HomeZone } from "./agents";
import type { Zone } from "./types";

export const VIEW = { width: 920, height: 768 };

export const ZONE_RECTS: Record<
  Zone,
  { x: number; y: number; width: number; height: number }
> = {
  desk: { x: 28, y: 28, width: 528, height: 540 },
  orchestrator: { x: 572, y: 28, width: 320, height: 180 },
  meeting: { x: 572, y: 224, width: 320, height: 344 },
  lounge: { x: 28, y: 584, width: 864, height: 156 },
};

// 인원이 늘면 자리 간격이 좁아지는 만큼 캐릭터와 가구도 작아진다.
// 이름과 말풍선 글자는 줄이지 않으므로 bubbleWidth는 축소 전 평면도 기준 폭이다.
export type Seat = { x: number; y: number; scale: number; bubbleWidth: number };

const DESK_ROW = 144;
const MEETING_ROW = 116;
// 구역 이름이 차지하는 높이
const TITLE_HEIGHT = 36;

// 구역마다 책상을 놓는 최소 열과 행. 인원이 넘치면 열을 먼저 늘린다.
const DESK_GRID: Record<HomeZone, { columns: number; rows: number }> = {
  desk: { columns: 3, rows: 4 },
  orchestrator: { columns: 1, rows: 1 },
};

export function deskSeat(zone: HomeZone, index: number, total: number): Seat {
  const rect = ZONE_RECTS[zone];
  const grid = DESK_GRID[zone];
  const columns = Math.min(4, Math.max(grid.columns, Math.ceil(total / grid.rows)));
  const rows = Math.max(grid.rows, Math.ceil(total / columns));
  const columnWidth = (rect.width - 8) / columns;
  const rowHeight = (rect.height - TITLE_HEIGHT) / rows;
  const scale = Math.min(1, columnWidth / 180, rowHeight / DESK_ROW);
  return {
    x: rect.x + 4 + columnWidth * ((index % columns) + 0.5),
    // 말풍선 글자는 줄지 않으므로 캐릭터가 작아진 만큼 위쪽 여백을 더 둔다.
    y: rect.y + TITLE_HEIGHT + rowHeight * Math.floor(index / columns) + 14 + 46.5 * scale,
    scale,
    bubbleWidth: Math.min(180, columnWidth - 4),
  };
}

function meetingSeat(seat: number, total: number): Seat {
  const { x, y, width } = ZONE_RECTS.meeting;
  const rows = Math.max(2, Math.ceil(total / 2));
  const rowHeight = (MEETING_ROW * 2) / rows;
  const scale = rowHeight / MEETING_ROW;
  return {
    x: x + width / 2 + (seat % 2 === 0 ? -74 : 74),
    y: y + 84 + rowHeight * Math.floor(seat / 2) + 59 * scale,
    scale,
    bubbleWidth: 142,
  };
}

function loungeSeat(index: number, total: number): Seat {
  const gap = 540 / Math.max(3, total - 1);
  const scale = Math.min(1, gap / 140);
  return {
    x: 105 + gap * index,
    y: ZONE_RECTS.lounge.y + 98,
    scale,
    bubbleWidth: Math.min(160, gap - 2),
  };
}

export function membersOf(zone: HomeZone, profiles: AgentProfile[]): AgentProfile[] {
  return profiles.filter(({ id }) => homeOf(id) === zone);
}

// 책상은 구역 인원끼리, 회의실과 대기실은 자리를 옮길 수 있는 인원끼리 나눠 쓴다.
export function seatFor(zone: Zone, profile: AgentProfile, profiles: AgentProfile[]): Seat {
  const sharing =
    zone === "desk" || zone === "orchestrator"
      ? membersOf(zone, profiles)
      : profiles.filter(({ id }) => !isHomeOnly(id));
  const index = sharing.findIndex(({ id }) => id === profile.id);
  if (zone === "desk" || zone === "orchestrator") return deskSeat(zone, index, sharing.length);
  if (zone === "meeting") return meetingSeat(profile.meetingSeat ?? index, sharing.length);
  return loungeSeat(index, sharing.length);
}

export const BUBBLE_FONT = 12;
const BUBBLE_PADDING = 25;

// 한글은 글자 크기만큼, 영문과 숫자는 그 60%, 띄어쓰기는 35%만큼 자리를 차지한다고 본다.
function charWidth(char: string): number {
  if (char === " ") return BUBBLE_FONT * 0.35;
  return char.charCodeAt(0) > 0x1100 ? BUBBLE_FONT : BUBBLE_FONT * 0.6;
}

// 캐릭터 아래 이름표의 폭
export function nameWidth(name: string): number {
  return Math.max(44, [...name].reduce((sum, char) => sum + charWidth(char), 14));
}

// 말풍선은 한 줄만 쓴다. 자리보다 길면 줄임표로 자른다.
export function fitBubble(
  message: string,
  maxWidth: number
): { text: string; width: number } {
  const chars = [...message];
  const fullWidth = chars.reduce((sum, char) => sum + charWidth(char), BUBBLE_PADDING);
  if (fullWidth <= maxWidth) return { text: message, width: fullWidth };

  let text = "";
  let width = BUBBLE_PADDING + BUBBLE_FONT;
  for (const char of chars) {
    if (width + charWidth(char) > maxWidth) break;
    text += char;
    width += charWidth(char);
  }
  return { text: `${text.trimEnd()}…`, width };
}
