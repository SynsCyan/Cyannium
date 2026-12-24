import type { Emblem } from "./agents";

// 육각 심볼 안에 들어가는 획. 컴퍼스 / DB / 맥박 / 화면 / 무한대 / C / NI / UM / 봉투 / 별 / 말풍선 / 게임기
const GLYPHS: Record<Exclude<Emblem, "pm">, string> = {
  architect: "M0 -10.5V-7M0 -7L-7.5 9M0 -7L7.5 9M-8.5 2.5Q0 7 8.5 2.5",
  dba: "M-8.5 -6.5A8.5 3.2 0 0 1 8.5 -6.5A8.5 3.2 0 0 1 -8.5 -6.5V6.5A8.5 3.2 0 0 0 8.5 6.5V-6.5M-8.5 0A8.5 3.2 0 0 0 8.5 0",
  operator: "M-12 0H-6L-2.5 -8L2.5 8L6 0H12",
  publisher: "M-10.5 -8H10.5V8H-10.5ZM-10.5 -2.5H10.5M-3.5 -2.5V8",
  devops: "M0 0C-3 -4.5 -5 -5.5 -7 -5.5A5.5 5.5 0 0 0 -7 5.5C-5 5.5 -3 4.5 0 0C3 -4.5 5 -5.5 7 -5.5A5.5 5.5 0 0 1 7 5.5C5 5.5 3 4.5 0 0",
  c: "M7 -6.5A9.5 9.5 0 1 0 7 6.5",
  ni: "M-9.5 6.5V-6.5L0.5 6.5V-6.5M8.5 -6.5V6.5",
  um: "M-12 -5.5V1.5A4 4 0 0 0 -4 1.5V-5.5M1.5 5.5V-5.5L6.5 1.5L11.5 -5.5V5.5",
  mail: "M-10 -6.5H10V6.5H-10ZM-10 -6.5L0 1L10 -6.5",
  persona: "M0 -10L2.5 -2.5L10 0L2.5 2.5L0 10L-2.5 2.5L-10 0L-2.5 -2.5Z",
  talk: "M-10 -8H10V5H0L-5 9.5V5H-10ZM-4.5 -1.5H4.5",
  game: "M-6 -5.5H6A5 5 0 0 1 11 -0.5V3A2.8 2.8 0 0 1 6 4.5L4.5 3H-4.5L-6 4.5A2.8 2.8 0 0 1 -11 3V-0.5A5 5 0 0 1 -6 -5.5ZM-5 -3V0.6M-6.8 -1.2H-3.2M5 -1.2H5.1",
  plain: "M-5 0H5M0 -5V5",
};

// 동그란 안경을 쓴 골댕이
function GoldenRetriever() {
  return (
    <>
      <circle r="22" fill="#F8E9CE" stroke="#E5B96B" strokeWidth="1.5" />
      <ellipse cx="-14" cy="-3" rx="6.2" ry="10.5" transform="rotate(14 -14 -3)" fill="#CA9647" />
      <ellipse cx="14" cy="-3" rx="6.2" ry="10.5" transform="rotate(-14 14 -3)" fill="#CA9647" />
      <circle r="13.5" fill="#E5B96B" />
      <ellipse cy="5.5" rx="7" ry="5.2" fill="#F4D9A6" />
      <ellipse cy="3.8" rx="2.6" ry="1.8" fill="#1F2937" />
      <path d="M-2.8 7.2Q0 9.4 2.8 7.2" fill="none" stroke="#5C4018" strokeWidth="1.2" strokeLinecap="round" />
      {[-5.2, 5.2].map((x) => (
        <g key={x}>
          <circle cx={x} cy="-2" r="1.4" fill="#1F2937" />
          <circle cx={x} cy="-2" r="4.4" fill="#FFFFFF" fillOpacity="0.22" stroke="#102321" strokeWidth="1.4" />
        </g>
      ))}
      <path d="M-0.8 -2H0.8" stroke="#102321" strokeWidth="1.4" />
    </>
  );
}

// 평면도의 svg 안에 바로 그릴 때 쓴다. 중심은 (0, 0), 반지름은 22다.
export function AgentShape({ emblem }: { emblem: Emblem }) {
  if (emblem === "pm") return <GoldenRetriever />;
  return (
    <>
      <path
        d="M0 -22L19 -11V11L0 22L-19 11V-11Z"
        fill="#0D9488"
        stroke="#0D9488"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d={GLYPHS[emblem]}
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </>
  );
}

export function AgentAvatar({
  emblem,
  className,
}: {
  emblem: Emblem;
  className?: string;
}) {
  return (
    <svg viewBox="-25 -25 50 50" className={className} aria-hidden="true">
      <AgentShape emblem={emblem} />
    </svg>
  );
}
