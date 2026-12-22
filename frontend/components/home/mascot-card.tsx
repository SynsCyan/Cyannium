"use client";

import { useState } from "react";

type MascotState = "BUILDING" | "REVIEWING" | "LOUNGE";

const MASCOT_ORDER: MascotState[] = ["BUILDING", "REVIEWING", "LOUNGE"];

const MASCOT_STATES: Record<MascotState, { text: string; color: string; bg: string }> = {
  BUILDING: { text: "UI와 에이전트 연동 다듬는 중", color: "#14B8A6", bg: "rgba(20,184,166,0.14)" },
  REVIEWING: { text: "테스트 코드와 구조 점검 중", color: "#F59E0B", bg: "rgba(245,158,11,0.15)" },
  LOUNGE: { text: "잠시 휴식하며 아이디어 정리 중", color: "#94A3B8", bg: "rgba(148,163,184,0.18)" },
};

// 동그란 딥 틸 안경을 쓴 골든 리트리버(골댕이) 마스코트.
function MascotAvatar({ ringColor }: { ringColor: string }) {
  return (
    <svg viewBox="0 0 96 96" className="size-full" fill="none" aria-hidden="true">
      <circle
        cx="48"
        cy="48"
        r="44"
        stroke={ringColor}
        strokeWidth="2.5"
        strokeDasharray="4 4"
        opacity="0.7"
        className="transition-colors"
      />
      <circle cx="48" cy="48" r="39" fill="var(--deep-teal)" />
      <ellipse cx="26" cy="46" rx="10" ry="18" transform="rotate(14 26 46)" fill="#C9974A" />
      <ellipse cx="70" cy="46" rx="10" ry="18" transform="rotate(-14 70 46)" fill="#C9974A" />
      <circle cx="48" cy="49" r="22" fill="#E5B769" />
      <ellipse cx="48" cy="57" rx="12" ry="9" fill="#F6DFB1" />
      <ellipse cx="48" cy="54" rx="4.2" ry="2.9" fill="#0B2E2F" />
      <path d="M43 60 Q48 63.5 53 60" stroke="#5C4018" strokeWidth="2" strokeLinecap="round" />
      <circle cx="39.5" cy="45" r="2.2" fill="#0B2E2F" />
      <circle cx="56.5" cy="45" r="2.2" fill="#0B2E2F" />
      <circle cx="39.5" cy="45" r="7.5" fill="rgba(125,240,232,0.12)" stroke="#083839" strokeWidth="2.4" />
      <circle cx="56.5" cy="45" r="7.5" fill="rgba(125,240,232,0.12)" stroke="#083839" strokeWidth="2.4" />
      <line x1="47" y1="45" x2="49" y2="45" stroke="#083839" strokeWidth="2.4" />
      <path d="M35.5 41.5 L38 40" stroke="#FFFFFF" strokeWidth="1.4" strokeLinecap="round" opacity="0.7" />
      <path d="M52.5 41.5 L55 40" stroke="#FFFFFF" strokeWidth="1.4" strokeLinecap="round" opacity="0.7" />
    </svg>
  );
}

export default function MascotCard() {
  const [state, setState] = useState<MascotState>("BUILDING");
  const current = MASCOT_STATES[state];

  function nextState() {
    const index = MASCOT_ORDER.indexOf(state);
    setState(MASCOT_ORDER[(index + 1) % MASCOT_ORDER.length]);
  }

  return (
    <section className="cy-card flex flex-col justify-between rounded-2xl p-6">
      <div className="flex items-center justify-between">
        <span className="text-faint font-mono text-[11px] font-medium">STATUS</span>
        <span
          className="inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 font-mono text-[11px] font-semibold"
          style={{ backgroundColor: current.bg, color: current.color }}
        >
          <span className="size-1.5 rounded-full" style={{ backgroundColor: current.color }} />
          {state}
        </span>
      </div>

      <div className="my-4 flex flex-col items-center text-center">
        <button
          type="button"
          onClick={nextState}
          title="눌러서 상태 바꾸기"
          aria-label="마스코트 상태 바꾸기"
          className="size-24 rounded-full p-1 transition-transform active:scale-95"
        >
          <MascotAvatar ringColor={current.color} />
        </button>
        <div className="border-border bg-surface-subtle mt-3 max-w-full rounded-xl border px-3 py-1.5 text-xs font-medium">
          “{current.text}”
        </div>
        <div className="text-faint mt-1.5 font-mono text-[11px]">PM · SynsCyan</div>
      </div>

      <div className="grid grid-cols-3 gap-1.5">
        {MASCOT_ORDER.map((key) => {
          const active = key === state;
          const chip = MASCOT_STATES[key];
          return (
            <button
              key={key}
              type="button"
              onClick={() => setState(key)}
              aria-pressed={active}
              className={`rounded-lg border py-1.5 font-mono text-[10.5px] font-semibold transition-colors ${
                active ? "" : "border-border bg-surface-subtle text-muted-foreground"
              }`}
              style={
                active
                  ? { borderColor: chip.color, backgroundColor: chip.bg, color: chip.color }
                  : undefined
              }
            >
              {key}
            </button>
          );
        })}
      </div>
    </section>
  );
}
