import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import Link from "next/link";
import { DoorOpen, Gamepad2, Mail, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { AgentProfile } from "./agents";
import { VIEW, type Seat } from "./layout";
import MessageDigest from "./message-digest";
import styles from "./office.module.css";
import OrderForm from "./order-form";
import { STATUS_INFO } from "./types";
import type { Office } from "./use-office";

// 휴대폰에서도 창 전체가 한눈에 들어오는 폭
const WIDTH = 280;
const EDGE = 8;
// 말풍선의 가운데 높이. 창은 이 자리에서 커진다.
const BUBBLE_Y = 46.5;
const BUBBLE_HALF = 12;

// 창이 평면도 위로 넘어가도 되는 높이. office-canvas.tsx의 pt-10(40px)보다 작아야 잘리지 않는다.
const HEADROOM = 38;

const percent = (value: number, total: number) => `${(value / total) * 100}%`;

// 누른 캐릭터를 가리지 않게 항상 말풍선 자리에서 위로 커진다.
function placeAt({ x, y }: Seat): CSSProperties {
  const bubbleBottom = y - BUBBLE_Y + BUBBLE_HALF;
  return {
    width: WIDTH,
    left: `clamp(${EDGE}px, calc(${percent(x, VIEW.width)} - ${WIDTH / 2}px), calc(100% - ${WIDTH + EDGE}px))`,
    bottom: percent(VIEW.height - bubbleBottom, VIEW.height),
    maxHeight: `calc(${percent(bubbleBottom, VIEW.height)} + ${HEADROOM}px)`,
    transformOrigin: "center bottom",
  };
}

type Props = {
  profile: AgentProfile;
  profiles: AgentProfile[];
  seat: Seat;
  office: Office;
  onClose: () => void;
};

// 캐릭터를 누르면 말풍선이 커져 생기는 창
export default function AgentPanel({ profile, profiles, seat, office, onClose }: Props) {
  const { state, actions } = office;
  const agent = state.agents[profile.id];
  const panel = useRef<HTMLDivElement>(null);

  // 좁은 화면에서는 창이 다 보이는 곳까지 민다.
  function reveal() {
    panel.current?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }

  useEffect(() => {
    (panel.current?.querySelector<HTMLElement>("input:enabled") ?? panel.current)?.focus({ preventScroll: true });
    // 움직임을 줄인 환경에서는 커지는 동작이 없어 바로 맞춘다.
    reveal();
  }, []);

  const contents: Record<NonNullable<AgentProfile["panel"]>, ReactNode> = {
    order: <OrderForm simulating={state.mode === "simulation"} onOrder={actions.order} />,
    mail: (
      <Button size="lg" className="w-full shrink-0" asChild>
        <Link href="/admin/mail">
          <Mail aria-hidden="true" />
          메일 창 열기
        </Link>
      </Button>
    ),
    game: (
      <Button size="lg" className="w-full shrink-0" asChild>
        <Link href="/admin/game">
          <Gamepad2 aria-hidden="true" />
          게임 개발실 입장
        </Link>
      </Button>
    ),
    digest: (
      <>
        {/* 메시지가 많으면 목록만 스크롤하고 아래 버튼은 항상 보이게 한다. */}
        <div className="min-h-0 overflow-y-auto" tabIndex={0} role="region" aria-label="메시지 정리">
          <MessageDigest selfId={profile.id} order={state.order} profiles={profiles} agents={state.agents} />
        </div>
        <Button size="lg" variant="outline" className="w-full shrink-0" asChild>
          <Link href="/office">
            <DoorOpen aria-hidden="true" />
            오피스 입장
          </Link>
        </Button>
      </>
    ),
  };

  return (
    <div
      ref={panel}
      role="dialog"
      aria-label={`${profile.name} 창`}
      tabIndex={-1}
      className={`${styles.panel} bg-card border-border absolute z-10 flex scroll-m-2 scroll-mt-20 flex-col rounded-2xl border p-3 shadow-lg outline-none`}
      style={placeAt(seat)}
      // 커지기 전에는 크기가 작게 재어지므로 다 커진 뒤 다시 맞춘다.
      onAnimationEnd={reveal}
      onKeyDown={(event) => {
        if (event.key === "Escape") onClose();
      }}
    >
      <div className={`${styles.panelBody} flex min-h-0 flex-col gap-3`}>
        <div className="flex items-start gap-2">
          <span
            aria-hidden="true"
            className="mt-1.5 size-2 shrink-0 rounded-full"
            style={{ background: STATUS_INFO[agent.status].color }}
          />
          <p className="min-w-0 flex-1 truncate text-sm" title={agent.message}>
            <span className="font-bold">{profile.name}</span> {agent.message}
          </p>
          <Button variant="ghost" size="icon-sm" className="-mt-1 -mr-1" aria-label="창 닫기" onClick={onClose}>
            <X aria-hidden="true" />
          </Button>
        </div>
        {profile.panel && contents[profile.panel]}
      </div>
    </div>
  );
}
