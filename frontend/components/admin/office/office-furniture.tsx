import { ZONE_RECTS, type Seat } from "./layout";

export const LINE = { stroke: "var(--furniture-line)", strokeWidth: 1.4 };

export function Desk({
  seat,
  label,
  wide,
  screen,
}: {
  seat: Seat;
  label: string;
  wide: boolean;
  screen: string;
}) {
  const width = wide ? 176 : 160;
  return (
    <g transform={`translate(${seat.x} ${seat.y}) scale(${seat.scale})`}>
      <rect x="-22" y="-44" width="44" height="22" rx="8" fill="var(--seat)" {...LINE} />
      <rect x={-width / 2} y="-22" width={width} height="68" rx="10" fill="var(--furniture)" {...LINE} />
      <rect x={-width / 2 + 12} y="-12" width="36" height="10" rx="3" fill={screen} />
      <rect x={width / 2 - 48} y="-12" width="36" height="10" rx="3" fill={screen} />
      <circle cx={-width / 2 + 24} cy="20" r="6.5" fill="var(--muted)" {...LINE} />
      <rect x={width / 2 - 34} y="10" width="20" height="24" rx="3" fill="var(--muted)" {...LINE} />
      {/* 책상이 작아져도 이름은 같은 크기로 보이게 한다. */}
      <text y={48 + 14 / Math.min(1, seat.scale)} textAnchor="middle" fontSize={12.5 / Math.min(1, seat.scale)} fontWeight="600" fill="var(--muted-foreground)">
        {label}
      </text>
    </g>
  );
}

export function Plant({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r="15" fill="var(--cushion)" />
      <path
        d="M0 -13C7 -13 11 -6 4 0C11 6 5 12 0 10C-6 12 -11 6 -4 0C-11 -6 -7 -13 0 -13Z"
        fill="var(--plant)"
      />
      <circle r="4.5" fill="var(--plant-core)" />
    </g>
  );
}

export function MeetingFurniture({ title }: { title: string }) {
  const { x, y, width, height } = ZONE_RECTS.meeting;
  return (
    <>
      <g transform={`translate(${x + width / 2} ${y})`}>
        <rect x="-120" y="40" width="240" height="32" rx="7" fill="var(--furniture)" {...LINE} />
        <text y="60.5" textAnchor="middle" fontSize="13" fontWeight="700" fill="var(--foreground)">
          {title}
        </text>
        <rect x="-48" y="118" width="96" height="172" rx="22" fill="var(--furniture)" {...LINE} />
        <rect x="-24" y="176" width="48" height="56" rx="8" fill="var(--floor)" {...LINE} strokeDasharray="3 3" />
      </g>
      <Plant x={x + width - 26} y={y + height - 26} />
    </>
  );
}

export function Sofa({ x }: { x: number }) {
  return (
    <g transform={`translate(${x} 450)`}>
      <rect width="250" height="48" rx="12" fill="var(--seat)" {...LINE} />
      {[8, 88, 168].map((left) => (
        <rect key={left} x={left} y="8" width="74" height="28" rx="7" fill="var(--cushion)" />
      ))}
    </g>
  );
}

export function LoungeFurniture() {
  return (
    // 안쪽 좌표는 대기실이 y=376에 있을 때를 기준으로 한다.
    <g transform={`translate(0 ${ZONE_RECTS.lounge.y - 376})`}>
      <Sofa x={84} />
      <Sofa x={416} />
      <circle cx="375" cy="474" r="22" fill="var(--furniture)" {...LINE} />
      <circle cx="370" cy="470" r="5.5" fill="var(--muted)" {...LINE} />
      <g transform="translate(704 436)">
        <rect width="140" height="54" rx="10" fill="var(--furniture)" {...LINE} />
        <rect x="16" y="12" width="44" height="30" rx="5" fill="var(--muted)" {...LINE} />
        <rect x="24" y="18" width="28" height="8" rx="2" fill="var(--cushion)" />
        <circle cx="86" cy="27" r="7" fill="var(--muted)" {...LINE} />
        <circle cx="112" cy="27" r="7" fill="var(--muted)" {...LINE} />
        <text x="70" y="73" textAnchor="middle" fontSize="13" fontWeight="600" fill="var(--muted-foreground)">
          커피 바
        </text>
      </g>
      <Plant x={869} y={508} />
    </g>
  );
}
