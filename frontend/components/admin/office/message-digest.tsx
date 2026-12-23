import type { AgentProfile } from "./agents";
import { STATUS_INFO, type AgentState, type AgentStatus } from "./types";

// 먼저 알아야 할 순서. 대기 중인 에이전트는 인원만 센다.
const PRIORITY: AgentStatus[] = ["error", "working", "reviewing", "done"];

type Props = {
  selfId: string;
  order: string | null;
  profiles: AgentProfile[];
  agents: Record<string, AgentState>;
};

// Communicator가 전하는 핵심 메시지. 지금 받은 지시와 에이전트들의 메시지를 중요한 순서로 추린다.
export default function MessageDigest({ selfId, order, profiles, agents }: Props) {
  const others = profiles.flatMap((profile) => {
    const agent = agents[profile.id];
    return agent && profile.id !== selfId ? [{ profile, agent }] : [];
  });
  // PM의 말풍선이 지시 내용 그대로면 같은 말을 두 번 보여 주지 않는다.
  const news = PRIORITY.flatMap((status) =>
    others.filter(({ agent }) => agent.status === status && agent.message !== order),
  );
  const idle = others.filter(({ agent }) => agent.status === "idle").length;

  return (
    <div className="space-y-2 text-sm">
      {order && (
        <p className="bg-accent rounded-lg px-3 py-2 [overflow-wrap:anywhere]">
          <span className="font-semibold">지시</span> {order}
        </p>
      )}
      {news.length > 0 && (
        <ul className="space-y-1.5" aria-label="핵심 메시지">
          {news.map(({ profile, agent }) => (
            <li key={profile.id} className="flex items-baseline gap-2">
              <span
                aria-hidden="true"
                className="size-2 shrink-0 rounded-full"
                style={{ background: STATUS_INFO[agent.status].color }}
              />
              <span className="min-w-0 [overflow-wrap:anywhere]">
                <span className="font-semibold">{profile.name}</span> {agent.message}
                <span className="sr-only"> ({STATUS_INFO[agent.status].label})</span>
              </span>
            </li>
          ))}
        </ul>
      )}
      <p className="text-muted-foreground text-xs">
        {!order && news.length === 0 ? "새 메시지가 없습니다. " : ""}대기 중 {idle}명
      </p>
    </div>
  );
}
