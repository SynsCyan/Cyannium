import type { AgentProfile } from "./agents";
import type { Zone } from "./types";

export const VIEW = { width: 920, height: 560 };

export const ZONE_RECTS: Record<
  Zone,
  { x: number; y: number; width: number; height: number }
> = {
  desk: { x: 28, y: 28, width: 528, height: 332 },
  meeting: { x: 572, y: 28, width: 320, height: 332 },
  lounge: { x: 28, y: 376, width: 864, height: 156 },
};

// 인원이 늘면 자리 간격이 좁아지는 만큼 캐릭터와 가구도 작아진다.
export type Seat = { x: number; y: number; scale: number; bubbleWidth: number };

const DESK_ROW = 144;
const MEETING_ROW = 97;

export function deskSeat(index: number, total: number): Seat {
  const columns = total <= 4 ? 2 : total <= 6 ? 3 : 4;
  const rows = Math.max(2, Math.ceil(total / columns));
  const columnWidth = 520 / columns;
  const rowHeight = (DESK_ROW * 2) / rows;
  const scale = Math.min(1, columnWidth / 180, rowHeight / DESK_ROW);
  return {
    x: 32 + columnWidth * ((index % columns) + 0.5),
    y: 64 + rowHeight * Math.floor(index / columns) + 56 * scale,
    scale,
    bubbleWidth: Math.min(180, columnWidth / scale - 8),
  };
}

function meetingSeat(seat: number, total: number): Seat {
  const rows = Math.max(2, Math.ceil(total / 2));
  const rowHeight = (MEETING_ROW * 2) / rows;
  const scale = rowHeight / MEETING_ROW;
  return {
    x: seat % 2 === 0 ? 658 : 806,
    y: 112 + rowHeight * Math.floor(seat / 2) + 59 * scale,
    scale,
    bubbleWidth: 142 / scale,
  };
}

function loungeSeat(index: number, total: number): Seat {
  const gap = 500 / Math.max(3, total - 1);
  const scale = Math.min(1, gap / 140);
  return {
    x: 125 + gap * index,
    y: 474,
    scale,
    bubbleWidth: Math.min(160, gap / scale - 6),
  };
}

export function seatFor(
  zone: Zone,
  profile: AgentProfile,
  index: number,
  total: number
): Seat {
  if (zone === "desk") return deskSeat(index, total);
  if (zone === "meeting") {
    return meetingSeat(profile.meetingSeat ?? index, total);
  }
  return loungeSeat(index, total);
}

const BUBBLE_FONT = 10.4;
const BUBBLE_PADDING = 32;

// 한글은 글자 크기만큼, 영문과 숫자는 그 60%만큼 자리를 차지한다고 본다.
function charWidth(char: string): number {
  return char.charCodeAt(0) > 0x1100 ? BUBBLE_FONT : BUBBLE_FONT * 0.6;
}

// 말풍선은 한 줄만 쓴다. 자리보다 길면 줄임표로 자른다.
export function fitBubble(
  message: string,
  maxWidth: number
): { text: string; width: number } {
  let text = "";
  let width = BUBBLE_PADDING;
  for (const char of message) {
    if (width + charWidth(char) > maxWidth - BUBBLE_FONT) {
      return { text: `${text.trimEnd()}…`, width: width + BUBBLE_FONT };
    }
    text += char;
    width += charWidth(char);
  }
  return { text, width };
}
