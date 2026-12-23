import { Desk, LINE, Plant, Sofa } from "@/components/admin/office/office-furniture";
import styles from "@/components/admin/office/office.module.css";
import { SEAT_STATUS_INFO, type SeatStatus, type TeamMember } from "./types";

// 관리자 오피스와 같은 모양으로 그린다. 왼쪽·오른쪽에 방 2개씩, 가운데에 현황판과 회의실이 있다.
const VIEW = { width: 1000, height: 700 };
const ROOM_SIZE = { width: 290, height: 250 };
const ROOMS = [
  { x: 28, y: 28, door: "right" },
  { x: 682, y: 28, door: "left" },
  { x: 28, y: 294, door: "right" },
  { x: 682, y: 294, door: "left" },
] as const;
const BOARD = { x: 334, y: 28, width: 332, height: 120 };
const MEETING = { x: 334, y: 164, width: 332, height: 380 };
const LOBBY = { x: 28, y: 560, width: 944, height: 112 };
const TABLE = { x: 500, y: 374 };
const CHAIR_ANGLES = [0, 45, 90, 135, 180, 225, 270, 315];

type Rect = { x: number; y: number; width: number; height: number };
type Seat = { x: number; y: number; scale: number };

// 방마다 책상을 하나씩 둔다. 팀원이 4명보다 많으면 방을 나눠 쓴다.
function deskSeat(index: number, total: number): Seat {
  const room = ROOMS[index % ROOMS.length];
  const perRoom = Math.max(1, Math.ceil(total / ROOMS.length));
  const width = ROOM_SIZE.width / perRoom;
  return {
    x: room.x + width * (Math.floor(index / ROOMS.length) + 0.5),
    y: room.y + 146,
    scale: Math.min(1.15, width / 190),
  };
}

// 회의실에서는 자기 방에서 가까운 쪽에 앉는다.
function meetingSeat(index: number, total: number): Seat {
  if (total <= ROOMS.length) {
    return {
      x: TABLE.x + (index % 2 === 0 ? -98 : 98),
      y: TABLE.y + (index < 2 ? -92 : 92),
      scale: 1,
    };
  }
  const angle = (Math.PI * 2 * index) / total - Math.PI / 2;
  return { x: TABLE.x + Math.cos(angle) * 110, y: TABLE.y + Math.sin(angle) * 110, scale: 0.8 };
}

function Zone({ rect, fill, name, label }: { rect: Rect; fill: string; name: string; label: string }) {
  return (
    <>
      <rect {...rect} rx="14" fill={fill} stroke="var(--wall)" strokeWidth="1.5" />
      <text x={rect.x + 20} y={rect.y + 28} fontSize="16" fontWeight="700" fill="var(--foreground)">
        {name}
        {label && (
          <tspan fontWeight="500" fill="var(--muted-foreground)">
            {` · ${label}`}
          </tspan>
        )}
      </text>
    </>
  );
}

function Room({ index, label }: { index: number; label: string }) {
  const { x, y, door } = ROOMS[index];
  const { width, height } = ROOM_SIZE;
  const doorX = door === "right" ? x + width : x;
  // 문은 가운데 쪽, 책장과 화분은 바깥쪽 벽에 둔다.
  const outerX = door === "right" ? x + 14 : x + width - 34;
  return (
    <>
      <Zone rect={{ x, y, width, height }} fill="var(--zone-desk)" name={`Room ${index + 1}`} label={label} />
      <rect x={doorX - 4} y={y + 98} width="8" height="54" rx="3" fill="var(--floor)" {...LINE} />
      <rect x={outerX} y={y + 48} width="20" height="66" rx="4" fill="var(--furniture)" {...LINE} />
      {[56, 76, 96].map((top) => (
        <rect key={top} x={outerX + 4} y={y + top} width="12" height="12" rx="2" fill="var(--cushion)" />
      ))}
      <Plant x={door === "right" ? x + 28 : x + width - 28} y={y + height - 26} />
    </>
  );
}

function Board({ team, counts }: { team: string; counts: Record<SeatStatus, number> }) {
  return (
    <>
      <Zone rect={BOARD} fill="var(--zone-meeting)" name="Board" label={`${team} 현황`} />
      <rect x={BOARD.x + 20} y={BOARD.y + 46} width={BOARD.width - 40} height="54" rx="8" fill="var(--furniture)" {...LINE} />
      {(["online", "meeting", "away"] as const).map((status, index) => (
        <g key={status} transform={`translate(${BOARD.x + 36 + index * 92} ${BOARD.y + 73})`}>
          <circle cx="4" r="5" fill={SEAT_STATUS_INFO[status].color} />
          <text x="15" y="5" fontSize="14" fontWeight="600" fill="var(--foreground)">
            {`${SEAT_STATUS_INFO[status].label} ${counts[status]}`}
          </text>
        </g>
      ))}
    </>
  );
}

function MeetingRoom() {
  return (
    <>
      <Zone rect={MEETING} fill="var(--zone-meeting)" name="Meeting" label="중앙 회의실" />
      {CHAIR_ANGLES.map((angle) => (
        <rect
          key={angle}
          x="-18"
          y="-108"
          width="36"
          height="26"
          rx="8"
          transform={`translate(${TABLE.x} ${TABLE.y}) rotate(${angle})`}
          fill="var(--seat)"
          {...LINE}
        />
      ))}
      <circle cx={TABLE.x} cy={TABLE.y} r="76" fill="var(--furniture)" {...LINE} />
      <Plant x={TABLE.x} y={TABLE.y} />
    </>
  );
}

function Lobby() {
  return (
    <>
      <Zone rect={LOBBY} fill="var(--zone-lounge)" name="Lobby" label="공용 로비" />
      <g transform="translate(0 158)">
        <Sofa x={204} />
        <Sofa x={546} />
      </g>
      <circle cx="500" cy="632" r="22" fill="var(--furniture)" {...LINE} />
      <circle cx="495" cy="628" r="5.5" fill="var(--muted)" {...LINE} />
      <Plant x={172} y={634} />
      <Plant x={828} y={634} />
    </>
  );
}

// 한글은 글자 크기만큼, 영문은 그 60%, 띄어쓰기와 괄호는 40%만큼 자리를 차지한다고 본다.
function textWidth(text: string, size: number): number {
  const ratio = (char: string) => (char.charCodeAt(0) > 0x1100 ? 1 : /[\s()]/.test(char) ? 0.4 : 0.6);
  return [...text].reduce((sum, char) => sum + ratio(char) * size, 0);
}

function StatusBubble({ y, status }: { y: number; status: SeatStatus }) {
  const { label, color } = SEAT_STATUS_INFO[status];
  const width = textWidth(label, 14) + 34;
  return (
    <g transform={`translate(0 ${y})`}>
      <rect x={-width / 2} y="-13" width={width} height="26" rx="13" fill="var(--card)" stroke="var(--furniture-line)" strokeWidth="1.5" />
      <circle cx={-width / 2 + 13} r="4.5" fill={color} />
      <text x="7" y="5" textAnchor="middle" fontSize="14" fontWeight="700" fill="var(--foreground)">
        {label}
      </text>
    </g>
  );
}

// 이름 아래에 닉네임을 적는다. 닉네임이 없으면 이름만 보여 준다.
function NameTag({ y, name, nickname, mine }: { y: number; name: string; nickname: string; mine: boolean }) {
  const text = mine ? `${name} (나)` : name;
  const width = Math.max(textWidth(text, 14), textWidth(nickname, 13)) + 24;
  return (
    <g transform={`translate(0 ${y})`}>
      <rect
        x={-width / 2}
        y="-13"
        width={width}
        height={nickname ? 43 : 26}
        rx="13"
        fill="var(--card)"
        stroke={mine ? "var(--primary)" : "var(--furniture-line)"}
        strokeWidth="1.5"
      />
      <text y="5" textAnchor="middle" fontSize="14" fontWeight="700" fill="var(--foreground)">
        {text}
      </text>
      {nickname && (
        <text y="22" textAnchor="middle" fontSize="13" fontWeight="500" fill="var(--muted-foreground)">
          {nickname}
        </text>
      )}
    </g>
  );
}

function MemberMarker({ member, status, mine, seat }: { member: TeamMember; status: SeatStatus; mine: boolean; seat: Seat }) {
  const { color } = SEAT_STATUS_INFO[status];
  return (
    <g className={styles.mover} style={{ transform: `translate(${seat.x}px, ${seat.y}px)` }} data-member={member.id}>
      <g transform={`scale(${seat.scale})`}>
        {status === "online" && (
          <circle className={styles.pulse} r="26" fill="none" stroke={color} strokeWidth="2.5" />
        )}
        <circle r="26" fill="var(--card)" stroke={color} strokeWidth="2.6" />
        <g opacity={status === "offline" ? 0.4 : status === "away" ? 0.7 : 1}>
          <path
            d="M0 -20L17.3 -10V10L0 20L-17.3 10V-10Z"
            fill="#0D9488"
            stroke="#0D9488"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <text y="4.8" textAnchor="middle" fontSize="13.5" fontWeight="700" fill="#FFFFFF">
            {member.name.slice(-2)}
          </text>
        </g>
      </g>
      <StatusBubble y={-46 * seat.scale} status={status} />
      <NameTag y={32 * seat.scale} name={member.name} nickname={member.nickname} mine={mine} />
    </g>
  );
}

export default function TeamOfficeMap({
  team,
  members,
  me,
  statusOf,
}: {
  team: string;
  members: TeamMember[];
  me: number | null;
  statusOf: (id: number) => SeatStatus;
}) {
  const total = members.length;
  const counts: Record<SeatStatus, number> = { online: 0, meeting: 0, away: 0, offline: 0 };
  for (const { id } of members) counts[statusOf(id)] += 1;
  const summary = members.map(({ id, name }) => `${name} ${SEAT_STATUS_INFO[statusOf(id)].label}`).join(", ");

  return (
    // 좁은 화면에서는 글자가 너무 작아지지 않도록 옆으로 밀어서 본다.
    <div
      className={`${styles.office} overflow-x-auto`}
      tabIndex={0}
      role="region"
      aria-label={`${team} 오피스 평면도`}
    >
      <svg
        viewBox={`0 0 ${VIEW.width} ${VIEW.height}`}
        className="border-border block h-auto w-full min-w-[800px] rounded-lg border select-none"
        role="img"
        aria-label={summary}
      >
        <defs>
          <pattern id="team-office-dots" width="24" height="24" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r="1.2" fill="var(--floor-dot)" />
          </pattern>
        </defs>
        <rect width={VIEW.width} height={VIEW.height} fill="var(--floor)" />
        <rect width={VIEW.width} height={VIEW.height} fill="url(#team-office-dots)" />

        {ROOMS.map((room, index) => (
          <Room
            key={`${room.x}-${room.y}`}
            index={index}
            label={total <= ROOMS.length ? (members[index]?.role ?? "") : ""}
          />
        ))}
        <Board team={team} counts={counts} />
        <MeetingRoom />
        <Lobby />

        {members.map(({ id }, index) => (
          <Desk
            key={id}
            seat={{ ...deskSeat(index, total), bubbleWidth: 0 }}
            // 이름표가 책상 앞에 있으므로 책상 이름은 따로 적지 않는다.
            label=""
            wide={false}
            screen={statusOf(id) === "online" ? "#2DD4BF" : "var(--screen-off)"}
          />
        ))}
        {members.map((member, index) => {
          const status = statusOf(member.id);
          return (
            <MemberMarker
              key={member.id}
              member={member}
              status={status}
              mine={member.id === me}
              seat={status === "meeting" ? meetingSeat(index, total) : deskSeat(index, total)}
            />
          );
        })}
      </svg>
    </div>
  );
}
