"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { authFetch } from "@/lib/auth-fetch";
import { useRequireLogin } from "@/lib/use-require-login";
import { useAuthStore } from "@/stores/auth-store";
import TeamChat from "./team-chat";
import TeamOfficeMap from "./team-office-map";
import {
  PRESENCE_STATUSES,
  SEAT_STATUS_INFO,
  type PresenceStatus,
  type SeatStatus,
  type TeamOffice as TeamOfficeData,
} from "./types";
import { useTeamPresence } from "./use-team-presence";

function Dot({ status }: { status: SeatStatus }) {
  return (
    <span
      aria-hidden="true"
      className="size-2.5 rounded-full"
      style={{ backgroundColor: SEAT_STATUS_INFO[status].color }}
    />
  );
}

function OfficeView({ office }: { office: TeamOfficeData }) {
  const isAdmin = useAuthStore((state) => state.isAdmin);
  const [status, setStatus] = useState<PresenceStatus>("online");
  const { statuses, connected, messages, sendMessage } = useTeamPresence(
    office.channel,
    office.me,
    status
  );
  const statusOf = (id: number): SeatStatus => (connected && statuses[id]) || "offline";
  const present = office.members.filter(({ id }) => statusOf(id) !== "offline").length;

  return (
    <>
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-2xl font-bold tracking-tight">{office.team} 오피스</h1>
        <span role="status" className="bg-mint-badge text-mint-ink rounded-full px-3 py-1 text-sm font-semibold">
          {connected ? `접속 ${present} / ${office.members.length}` : "실시간 연결 중…"}
        </span>
        {isAdmin && (
          <Button variant="outline" size="lg" className="ml-auto" asChild>
            <Link href="/admin">
              <ShieldCheck aria-hidden="true" />
              관리자 화면
            </Link>
          </Button>
        )}
      </div>

      <Card>
        <CardContent>
          <TeamOfficeMap team={office.team} members={office.members} me={office.me} statusOf={statusOf} />
        </CardContent>
      </Card>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <ul className="text-muted-foreground flex flex-wrap gap-4 text-sm" aria-label="상태 표시">
          {(["online", "offline", "meeting", "away"] as const).map((key) => (
            <li key={key} className="flex items-center gap-1.5">
              <Dot status={key} />
              {SEAT_STATUS_INFO[key].label}
            </li>
          ))}
        </ul>
        {office.me === null ? (
          <p className="text-muted-foreground text-sm break-keep">
            로그인한 이메일이 주소록의 {office.team}에 없어 내 자리는 표시하지 않습니다.
          </p>
        ) : (
          <div className="flex items-center gap-2" role="group" aria-label="내 상태">
            <span className="text-sm font-semibold">내 상태</span>
            {PRESENCE_STATUSES.map((key) => (
              <Button
                key={key}
                size="lg"
                variant={status === key ? "default" : "outline"}
                aria-pressed={status === key}
                onClick={() => setStatus(key)}
              >
                {SEAT_STATUS_INFO[key].label}
              </Button>
            ))}
          </div>
        )}
      </div>

      {office.me !== null && (
        <TeamChat
          me={office.me}
          members={office.members}
          messages={messages}
          connected={connected}
          onSend={sendMessage}
        />
      )}
    </>
  );
}

export default function TeamOffice() {
  const isLoggedIn = useRequireLogin();
  const [office, setOffice] = useState<TeamOfficeData | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isLoggedIn) return;
    let active = true;
    authFetch("/office/team")
      .then(async (response) => {
        const body = await response.json().catch(() => null);
        if (!active) return;
        if (response.ok && body) setOffice(body as TeamOfficeData);
        else setError(typeof body?.detail === "string" ? body.detail : "오피스를 불러오지 못했습니다.");
      })
      .catch(() => {
        if (active) setError("백엔드 서버에 연결할 수 없습니다.");
      });
    return () => {
      active = false;
    };
  }, [isLoggedIn]);

  if (!isLoggedIn) return null;
  if (error) {
    return (
      <p role="alert" className="text-destructive text-sm break-keep">
        {error}
      </p>
    );
  }
  if (!office) return <p className="text-muted-foreground text-sm">오피스를 불러오는 중…</p>;
  return <OfficeView office={office} />;
}
