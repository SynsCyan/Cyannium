import { useState, type FormEvent, type ReactNode } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Tabs } from "radix-ui";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { AgentAvatar } from "./agent-avatar";
import { homeOf, isHomeOnly, type AgentProfile } from "./agents";
import {
  STATUSES,
  STATUS_INFO,
  ZONES,
  ZONE_INFO,
  type AgentState,
  type LogEntry,
  type Selection,
  type Zone,
} from "./types";
import type { Office } from "./use-office";

const LOG_LIMIT = 8;
const CHOICE_CLASS = "aria-pressed:border-ring aria-pressed:bg-accent";
const TAB_CLASS =
  "text-muted-foreground data-[state=active]:bg-card data-[state=active]:text-foreground focus-visible:ring-ring cursor-pointer rounded-md px-2 py-1.5 text-xs font-semibold outline-none focus-visible:ring-2 data-[state=active]:shadow-xs";

function StatusLabel({ agent }: { agent: AgentState }) {
  const { label, color } = STATUS_INFO[agent.status];
  return (
    <span className="bg-muted inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold">
      <span className="size-2 rounded-full" style={{ background: color }} />
      {label}
    </span>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="space-y-1.5">
      <p className="text-muted-foreground text-xs font-semibold">{label}</p>
      {children}
    </div>
  );
}

function Logs({ logs }: { logs: LogEntry[] }) {
  return (
    <Field label="최근 로그">
      {logs.length === 0 ? (
        <p className="text-muted-foreground text-xs">아직 기록이 없습니다.</p>
      ) : (
        <ul className="max-h-48 space-y-1.5 overflow-y-auto" tabIndex={0} aria-label="최근 로그">
          {logs.slice(0, LOG_LIMIT).map((log) => (
            <li key={log.id} className="bg-muted flex gap-2 rounded-md px-2.5 py-1.5 text-xs">
              <span className="text-muted-foreground shrink-0 tabular-nums">
                {new Date(log.at).toLocaleTimeString("ko-KR", { hour12: false })}
              </span>
              <span>{log.text}</span>
            </li>
          ))}
        </ul>
      )}
    </Field>
  );
}

function MessageForm({
  message,
  onSubmit,
}: {
  message: string;
  onSubmit: (message: string) => void;
}) {
  const [draft, setDraft] = useState(message);

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (draft.trim()) onSubmit(draft.trim());
  }

  return (
    <form onSubmit={handleSubmit} className="flex gap-2">
      <Input
        value={draft}
        maxLength={60}
        aria-label="말풍선 메시지"
        onChange={(event) => setDraft(event.target.value)}
      />
      <Button type="submit" variant="outline" disabled={!draft.trim()}>
        적용
      </Button>
    </form>
  );
}

function AgentControls({ agent, office }: { agent: AgentState; office: Office }) {
  const { state, actions } = office;
  const home = homeOf(agent.agent_id);
  const homeOnly = isHomeOnly(agent.agent_id);
  // 책상 구역은 자기 책상이 있는 곳만 고를 수 있다.
  const zones = ZONES.filter((zone) => zone === home || zone === "meeting" || zone === "lounge");
  if (state.mode === "sse") {
    return (
      <p className="text-muted-foreground text-xs break-keep">
        SSE 연동 중에는 서버가 보낸 상태만 보여 줍니다. 직접 바꾸려면 시뮬레이션으로
        전환하세요.
      </p>
    );
  }
  return (
    <>
      <Field label="상태 바꾸기">
        <div className="grid grid-cols-3 gap-1.5">
          {STATUSES.map((status) => (
            <Button
              key={status}
              variant="outline"
              size="sm"
              className={CHOICE_CLASS}
              aria-pressed={agent.status === status}
              onClick={() => actions.setStatus(agent.agent_id, status)}
            >
              {STATUS_INFO[status].label}
            </Button>
          ))}
        </div>
      </Field>
      <Field label="구역 옮기기">
        <div className="grid grid-cols-3 gap-1.5">
          {zones.map((zone) => (
            <Button
              key={zone}
              variant="outline"
              size="sm"
              className={CHOICE_CLASS}
              aria-pressed={agent.zone === zone}
              disabled={homeOnly && zone !== home}
              onClick={() => actions.edit(agent.agent_id, { zone })}
            >
              {ZONE_INFO[zone].name}
            </Button>
          ))}
        </div>
        {homeOnly && <p className="text-muted-foreground text-xs">이 에이전트는 항상 자기 자리에 있습니다.</p>}
      </Field>
      <Field label="메시지 바꾸기">
        {/* 메시지가 다른 이유로 바뀌면 입력칸도 새 메시지로 다시 시작한다. */}
        <MessageForm
          key={`${agent.agent_id}-${agent.message}`}
          message={agent.message}
          onSubmit={(message) => actions.edit(agent.agent_id, { message })}
        />
      </Field>
    </>
  );
}

function AgentDetail({
  profile,
  agent,
  office,
}: {
  profile: AgentProfile;
  agent: AgentState;
  office: Office;
}) {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <AgentAvatar emblem={profile.emblem} className="size-12 shrink-0" />
        <div className="min-w-0">
          <p className="text-base font-bold">
            {profile.name}{" "}
            <span className="text-muted-foreground text-sm font-medium">{agent.role}</span>
          </p>
          <p className="text-muted-foreground text-xs break-keep">{profile.duty}</p>
        </div>
      </div>
      <div className="flex flex-wrap gap-1.5">
        <StatusLabel agent={agent} />
        <span className="bg-muted rounded-full px-2.5 py-1 text-xs font-semibold">
          {ZONE_INFO[agent.zone].name} · {ZONE_INFO[agent.zone].label}
        </span>
      </div>
      <div className="bg-muted space-y-1 rounded-lg px-3 py-2.5">
        <p className="font-semibold">{agent.message}</p>
        <p className="text-muted-foreground text-xs">사용 도구: {agent.tool || "없음"}</p>
      </div>
      {profile.links && (
        <Field label="바로가기">
          {profile.links.map(({ label, href }) => (
            <Button key={href} variant="outline" className="w-full justify-between" asChild>
              <Link href={href}>
                {label}
                <ArrowRight aria-hidden="true" />
              </Link>
            </Button>
          ))}
        </Field>
      )}
      <AgentControls agent={agent} office={office} />
      <Logs logs={office.state.logs.filter((log) => log.agentId === agent.agent_id)} />
    </div>
  );
}

function ZoneDetail({
  zone,
  members,
  office,
}: {
  zone: Zone;
  members: AgentProfile[];
  office: Office;
}) {
  const { agents, logs } = office.state;
  return (
    <div className="space-y-4">
      <div>
        <p className="text-base font-bold">
          {ZONE_INFO[zone].name}{" "}
          <span className="text-muted-foreground text-sm font-medium">
            {ZONE_INFO[zone].label}
          </span>
        </p>
        <p className="text-muted-foreground text-xs break-keep">{ZONE_INFO[zone].role}</p>
      </div>
      <Field label={`이 구역의 에이전트 ${members.length}명`}>
        {members.length === 0 ? (
          <p className="text-muted-foreground text-xs">지금은 아무도 없습니다.</p>
        ) : (
          <ul className="space-y-1.5">
            {members.map(({ id, name }) => (
              <li key={id} className="bg-muted space-y-1 rounded-lg px-3 py-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold">{name}</span>
                  <StatusLabel agent={agents[id]} />
                </div>
                <p className="text-xs">{agents[id].message}</p>
                <p className="text-muted-foreground text-xs">
                  사용 도구: {agents[id].tool || "없음"}
                </p>
              </li>
            ))}
          </ul>
        )}
      </Field>
      <Logs logs={logs.filter((log) => log.zone === zone)} />
    </div>
  );
}

function AgentButtons({
  profiles,
  agents,
  selectedId,
  onSelect,
}: {
  profiles: AgentProfile[];
  agents: Record<string, AgentState>;
  selectedId?: string;
  onSelect: (selection: Selection) => void;
}) {
  return (
    <div className="grid grid-cols-2 gap-2">
      {profiles.map((profile) => {
        const agent = agents[profile.id];
        if (!agent) return null;
        return (
          <button
            key={profile.id}
            type="button"
            aria-pressed={selectedId === profile.id}
            onClick={() => onSelect({ kind: "agent", agentId: profile.id })}
            className="border-border bg-muted aria-pressed:border-ring aria-pressed:bg-card focus-visible:ring-ring flex min-w-0 cursor-pointer items-center gap-2 rounded-lg border p-2 text-left outline-none focus-visible:ring-2"
          >
            <AgentAvatar emblem={profile.emblem} className="size-7 shrink-0" />
            <span className="min-w-0 flex-1">
              <span className="flex items-center gap-1.5 text-xs font-bold">
                {profile.name}
                <span
                  className="size-2 shrink-0 rounded-full"
                  style={{ background: STATUS_INFO[agent.status].color }}
                />
                <span className="sr-only">{STATUS_INFO[agent.status].label}</span>
              </span>
              <span className="text-muted-foreground block truncate text-xs">
                {agent.message}
              </span>
            </span>
          </button>
        );
      })}
    </div>
  );
}

export default function StatusPanel({
  profiles,
  office,
  selection,
  onSelect,
}: {
  profiles: AgentProfile[];
  office: Office;
  selection: Selection;
  onSelect: (selection: Selection) => void;
}) {
  const { agents, mode, lastPayload } = office.state;
  const profile =
    selection.kind === "agent"
      ? profiles.find(({ id }) => id === selection.agentId)
      : undefined;
  const agent = profile && agents[profile.id];
  const members =
    selection.kind === "zone"
      ? profiles.filter(({ id }) => agents[id]?.zone === selection.zone)
      : [];
  const payload =
    mode === "sse" ? lastPayload : (agent ?? members.map(({ id }) => agents[id]));

  return (
    <aside className="min-w-0 space-y-4" aria-label="상태 패널">
      <Card>
        <CardContent>
          <Tabs.Root defaultValue="detail">
            <Tabs.List
              aria-label="패널 내용"
              className="bg-muted grid grid-cols-2 gap-1 rounded-lg p-1"
            >
              <Tabs.Trigger value="detail" className={TAB_CLASS}>
                상세
              </Tabs.Trigger>
              <Tabs.Trigger value="json" className={TAB_CLASS}>
                SSE JSON
              </Tabs.Trigger>
            </Tabs.List>

            <Tabs.Content value="detail" className="mt-4">
              {profile && agent && (
                <AgentDetail profile={profile} agent={agent} office={office} />
              )}
              {selection.kind === "zone" && (
                <ZoneDetail zone={selection.zone} members={members} office={office} />
              )}
            </Tabs.Content>

            <Tabs.Content value="json" className="mt-4 space-y-2">
              <p className="text-muted-foreground text-xs">
                {mode === "sse" ? "마지막으로 받은 데이터" : "선택한 대상의 현재 상태"}
              </p>
              {mode === "sse" && lastPayload === null ? (
                <p className="text-sm">아직 받은 데이터가 없습니다.</p>
              ) : (
                <pre
                  tabIndex={0}
                  aria-label="상태 JSON"
                  className="max-h-96 overflow-auto rounded-lg bg-[#0F1B1A] p-3 font-mono text-xs leading-relaxed text-[#D6F5EF]"
                >
                  {JSON.stringify(payload, null, 2)}
                </pre>
              )}
            </Tabs.Content>
          </Tabs.Root>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-semibold">
            전체 에이전트 ({profiles.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          <AgentButtons
            profiles={profiles}
            agents={agents}
            selectedId={profile?.id}
            onSelect={onSelect}
          />
        </CardContent>
      </Card>
    </aside>
  );
}
