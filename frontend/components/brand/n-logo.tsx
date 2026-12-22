import { useId } from "react";

// 시안늄 N 로고: 뒤쪽 민트 사선 리본 + 앞쪽 딥 틸 기둥 2개.
// 색은 globals.css의 --n-* 변수를 써서 다크/라이트 모드를 따라간다.
export default function NLogo({
  className = "size-8",
  title,
}: {
  className?: string;
  title?: string;
}) {
  const id = useId().replace(/:/g, "");
  const pillar = `n-pillar-${id}`;
  const ribbon = `n-ribbon-${id}`;
  const leftClip = `n-left-${id}`;
  const rightClip = `n-right-${id}`;

  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      className={className}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
    >
      <defs>
        <linearGradient id={pillar} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--n-pillar-top)" />
          <stop offset="100%" stopColor="var(--n-pillar-bot)" />
        </linearGradient>
        <linearGradient id={ribbon} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="var(--n-ribbon-1)" />
          <stop offset="55%" stopColor="var(--n-ribbon-2)" />
          <stop offset="100%" stopColor="var(--n-ribbon-3)" />
        </linearGradient>
        <clipPath id={leftClip}>
          <rect x="11" y="7" width="13" height="50" rx="6.5" />
        </clipPath>
        <clipPath id={rightClip}>
          <rect x="40" y="7" width="13" height="50" rx="6.5" />
        </clipPath>
      </defs>

      {/* 뒤쪽: 밝은 민트 사선 리본과 접힘 면 */}
      <g className="n-logo-ribbon">
        <polygon points="21,8 49,49 43,56 15,15" fill={`url(#${ribbon})`} />
        <polygon points="21,8 37,31 24,25" fill="#FFFFFF" opacity="0.28" />
        <polygon points="33,29 49,49 43,56 38,41" fill="#0D9488" opacity="0.16" />
      </g>

      {/* 앞쪽: 왼쪽 기둥 + 아래쪽 접힘 그림자 */}
      <rect x="11" y="7" width="13" height="50" rx="6.5" fill={`url(#${pillar})`} />
      <polygon
        points="9,39 26,51 26,60 9,60"
        fill="var(--n-fold)"
        clipPath={`url(#${leftClip})`}
      />

      {/* 앞쪽: 오른쪽 기둥 + 위쪽 접힘 그림자 */}
      <rect x="40" y="7" width="13" height="50" rx="6.5" fill={`url(#${pillar})`} />
      <polygon
        points="38,4 55,4 55,26 38,14"
        fill="var(--n-fold)"
        clipPath={`url(#${rightClip})`}
      />
    </svg>
  );
}
