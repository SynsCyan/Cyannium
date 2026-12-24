import type { KeyboardEvent, ReactNode } from "react";
import AgentPanel from "./agent-panel";
import { AgentShape } from "./agent-avatar";
import { homeOf, type AgentProfile, type HomeZone } from "./agents";
import { BUBBLE_FONT, VIEW, ZONE_RECTS, deskSeat, fitBubble, membersOf, nameWidth, seatFor, type Seat } from "./layout";
import { Desk, LoungeFurniture, MeetingFurniture, Plant } from "./office-furniture";
import styles from "./office.module.css";
import {
  STATUS_INFO,
  ZONES,
  ZONE_INFO,
  type AgentState,
  type Selection,
  type Zone,
} from "./types";
import type { Office } from "./use-office";

type Placed = { profile: AgentProfile; agent: AgentState; seat: Seat };

const ACCENT = "#14B8A6";

// svg 요소도 버튼처럼 클릭, Enter, Space로 누를 수 있게 한다.
function pressable(onPress: () => void) {
  return {
    role: "button",
    tabIndex: 0,
    onClick: onPress,
    onKeyDown: (event: KeyboardEvent) => {
      if (event.key !== "Enter" && event.key !== " ") return;
      event.preventDefault();
      onPress();
    },
  };
}

function moveTo({ x, y, scale }: Seat) {
  return { transform: `translate(${x}px, ${y}px) scale(${scale})` };
}

// 캐릭터가 작아져도 글자는 같은 크기로 보이도록 축소를 되돌린다.
function unscaledAt(y: number, { scale }: Seat) {
  return `translate(0 ${y}) scale(${1 / scale})`;
}

function screenColor(agent: AgentState | undefined): string {
  if (!agent || agent.zone !== homeOf(agent.agent_id) || agent.status === "idle") return "var(--screen-off)";
  return agent.status === "error" ? STATUS_INFO.error.color : "#2DD4BF";
}

function linkColor(a: AgentState, b: AgentState): string {
  const statuses = [a.status, b.status];
  if (statuses.includes("error")) return STATUS_INFO.error.color;
  if (statuses.includes("reviewing")) return STATUS_INFO.reviewing.color;
  return ACCENT;
}

function Links({ placed }: { placed: Placed[] }) {
  return placed.map(({ agent, seat }) => {
    const target = placed.find(({ profile }) => profile.id === agent.connected_to);
    if (!target || target.agent === agent) return null;
    return (
      <line
        // 위치가 바뀌면 새로 그려 다시 나타나게 한다.
        key={`${agent.agent_id}-${agent.zone}-${target.profile.id}-${target.agent.zone}`}
        className={styles.link}
        x1={seat.x}
        y1={seat.y}
        x2={target.seat.x}
        y2={target.seat.y}
        stroke={linkColor(agent, target.agent)}
        strokeWidth="2.4"
        strokeDasharray="7 5"
      />
    );
  });
}

function StatusBadge({ status }: { status: AgentState["status"] }) {
  if (status === "working" || status === "reviewing") return null;
  return (
    <g transform="translate(19 -19)">
      <circle r="8" fill={STATUS_INFO[status].color} stroke="var(--card)" strokeWidth="2" />
      {status !== "idle" && (
        <path
          d={status === "done" ? "M-3 0L-1 2.4L3.2 -2.4" : "M0 -3.6V0.8M0 3.4V3.5"}
          fill="none"
          stroke="#102321"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
    </g>
  );
}

function AgentMarker({
  placed: { profile, agent, seat },
  selected,
  onSelect,
}: {
  placed: Placed;
  selected: boolean;
  onSelect: () => void;
}) {
  const { color, label } = STATUS_INFO[agent.status];
  const labelWidth = nameWidth(profile.name);
  return (
    <g
      className={`${styles.mover} ${styles.agent} ${selected ? styles.selected : ""}`}
      style={moveTo(seat)}
      data-agent={profile.id}
      aria-pressed={selected}
      aria-label={`${profile.name}, ${ZONE_INFO[agent.zone].label}, ${label}, ${agent.message}`}
      {...pressable(onSelect)}
    >
      {agent.status === "working" && (
        <circle className={styles.pulse} r="26" fill="none" stroke={color} strokeWidth="2.5" />
      )}
      <circle
        className={styles.outline}
        r="31"
        fill="none"
        stroke={ACCENT}
        strokeWidth="2"
        strokeDasharray="4 3"
      />
      <circle r="26" fill="var(--card)" stroke={color} strokeWidth="2.6" />
      <g transform="scale(0.9)">
        <AgentShape emblem={profile.emblem} />
      </g>
      <StatusBadge status={agent.status} />
      <g transform={unscaledAt(29, seat)}>
        <rect
          x={-labelWidth / 2}
          y="-9"
          width={labelWidth}
          height="18"
          rx="9"
          fill="var(--card)"
          stroke="var(--furniture-line)"
          strokeWidth="1.2"
        />
        <text y="4.2" textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--foreground)">
          {profile.name}
        </text>
      </g>
    </g>
  );
}

function Bubble({ agent, seat }: { agent: AgentState; seat: Seat }) {
  const { text, width } = fitBubble(agent.message, seat.bubbleWidth);
  if (!text) return null;
  const { color } = STATUS_INFO[agent.status];
  return (
    <g
      className={styles.mover}
      style={moveTo(seat)}
      data-bubble={agent.agent_id}
      pointerEvents="none"
      aria-hidden="true"
    >
      <g transform={unscaledAt(-46.5, seat)}>
        <rect
          x={-width / 2}
          y="-12"
          width={width}
          height="24"
          rx="12"
          fill="var(--card)"
          stroke={agent.status === "error" ? color : "var(--furniture-line)"}
          strokeWidth="1.3"
        />
        <circle cx={-width / 2 + 10} r="3.5" fill={color} />
        <text x={-width / 2 + 17} y="4.2" fontSize={BUBBLE_FONT} fontWeight="600" fill="var(--foreground)">
          {text}
        </text>
      </g>
    </g>
  );
}

export default function OfficeCanvas({
  profiles,
  office,
  title,
  selection,
  onSelect,
  openId,
  onOpen,
}: {
  profiles: AgentProfile[];
  office: Office;
  title: string;
  selection: Selection;
  onSelect: (selection: Selection) => void;
  // 말풍선이 창으로 커진 에이전트
  openId: string | null;
  onOpen: (agentId: string | null) => void;
}) {
  const { agents } = office.state;
  const placed = profiles.flatMap((profile): Placed[] => {
    const agent = agents[profile.id];
    if (!agent) return [];
    return [{ profile, agent, seat: seatFor(agent.zone, profile, profiles) }];
  });
  const opened = placed.find(({ profile }) => profile.id === openId);

  function closePanel() {
    onOpen(null);
    // 키보드로 쓰던 사람이 누르던 캐릭터로 돌아가게 한다.
    document.querySelector<SVGElement>(`[data-agent="${openId}"]`)?.focus({ preventScroll: true });
  }

  const desks = (zone: HomeZone) =>
    membersOf(zone, profiles).map((profile, index, members) => (
      <Desk
        key={profile.id}
        seat={deskSeat(zone, index, members.length)}
        label={`${profile.name} ${profile.emblem === "pm" ? "지휘석" : "데스크"}`}
        wide={profile.emblem === "pm"}
        screen={screenColor(agents[profile.id])}
      />
    ));

  const furniture: Record<Zone, ReactNode> = {
    desk: desks("desk"),
    orchestrator: (
      <>
        {desks("orchestrator")}
        <Plant x={866} y={182} />
      </>
    ),
    meeting: <MeetingFurniture title={title} />,
    lounge: <LoungeFurniture />,
  };

  return (
    // 좁은 화면에서는 글자가 너무 작아지지 않도록 옆으로 밀어서 본다. 위 여백은 윗줄 자리의 창이 잘리지 않게 한다.
    <div className="-mt-10 overflow-x-auto pt-10" tabIndex={0} role="region" aria-label="오피스 평면도">
      <div className="relative min-w-[680px]">
        <svg
          viewBox={`0 0 ${VIEW.width} ${VIEW.height}`}
          className="border-border block h-auto w-full rounded-lg border select-none"
        >
          <defs>
            <pattern id="office-dots" width="24" height="24" patternUnits="userSpaceOnUse">
              <circle cx="2" cy="2" r="1.2" fill="var(--floor-dot)" />
            </pattern>
          </defs>
          <rect width={VIEW.width} height={VIEW.height} fill="var(--floor)" />
          <rect width={VIEW.width} height={VIEW.height} fill="url(#office-dots)" />

          {ZONES.map((zone) => {
            const { x, y, width, height } = ZONE_RECTS[zone];
            const selected = selection.kind === "zone" && selection.zone === zone;
            return (
              <g
                key={zone}
                className={`${styles.zone} ${selected ? styles.selected : ""}`}
                data-zone={zone}
                aria-pressed={selected}
                aria-label={`${ZONE_INFO[zone].name} ${ZONE_INFO[zone].label} 구역`}
                {...pressable(() => {
                  onSelect({ kind: "zone", zone });
                  onOpen(null);
                })}
              >
                <rect
                  x={x}
                  y={y}
                  width={width}
                  height={height}
                  rx="14"
                  fill={`var(--zone-${zone})`}
                  stroke="var(--wall)"
                  strokeWidth="1.5"
                />
                <rect
                  className={styles.outline}
                  x={x + 3}
                  y={y + 3}
                  width={width - 6}
                  height={height - 6}
                  rx="11"
                  fill="none"
                  stroke={ACCENT}
                  strokeWidth="2"
                  strokeDasharray="6 4"
                />
                <text x={x + 20} y={y + 26} fontSize="15" fontWeight="700" fill="var(--foreground)">
                  {ZONE_INFO[zone].name}
                  <tspan fontWeight="500" fill="var(--muted-foreground)">
                    {` · ${ZONE_INFO[zone].label}`}
                  </tspan>
                </text>
                {furniture[zone]}
              </g>
            );
          })}

          <Links placed={placed} />
          {placed.map((item) => (
            <AgentMarker
              key={item.profile.id}
              placed={item}
              selected={
                selection.kind === "agent" && selection.agentId === item.profile.id
              }
              onSelect={() => {
                const { id, panel } = item.profile;
                onSelect({ kind: "agent", agentId: id });
                onOpen(panel ? id : null);
              }}
            />
          ))}
          {placed.map(
            ({ profile, agent, seat }) =>
              profile.id !== openId && <Bubble key={profile.id} agent={agent} seat={seat} />
          )}
        </svg>
        {opened && (
          <AgentPanel
            key={opened.profile.id}
            profile={opened.profile}
            profiles={profiles}
            seat={opened.seat}
            office={office}
            onClose={closePanel}
          />
        )}
      </div>
    </div>
  );
}
