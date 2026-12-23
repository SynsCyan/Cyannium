"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { authFetch } from "@/lib/auth-fetch";
import { useRequireLogin } from "@/lib/use-require-login";
import { AgentAvatar } from "../office/agent-avatar";
import type { DevReport, ReportItem } from "./types";

const TIME = new Intl.DateTimeFormat("ko-KR", {
  timeZone: "Asia/Seoul",
  month: "long",
  day: "numeric",
  hour: "numeric",
});

type Loaded = { key: number; report: DevReport | null; error: string };

function Section({ title, items, empty }: { title: string; items: ReportItem[]; empty: string }) {
  return (
    <section className="space-y-1.5">
      <h3 className="text-sm font-semibold">{title}</h3>
      {items.length === 0 ? (
        <p className="text-muted-foreground text-sm">{empty}</p>
      ) : (
        <ul className="list-disc space-y-1 pl-5 text-sm">
          {items.map(({ text, url }) => (
            <li key={`${url}-${text}`} className="[overflow-wrap:anywhere]">
              <a href={url} target="_blank" rel="noreferrer" className="hover:text-primary underline underline-offset-4">
                {text}
              </a>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function Report({ report }: { report: DevReport }) {
  // 못 읽은 것이 있으면 "없음"이라고 단정하지 않는다.
  const empty = report.unknown.length > 0 ? "확인한 범위에는 없음" : "없음";
  return (
    <div className="space-y-5">
      <p className="text-muted-foreground text-sm">
        {report.repository} · {TIME.format(new Date(report.start))} ~ {TIME.format(new Date(report.end))}
      </p>
      {!report.changed && report.unknown.length === 0 ? (
        <p className="text-sm font-semibold">변경 없음</p>
      ) : (
        <>
          <Section title="되는 것" items={report.working} empty={empty} />
          <Section title="안 되는 것" items={report.broken} empty={empty} />
          <Section title="다음 할 일" items={report.todo} empty={empty} />
          <Section title="근거: 커밋" items={report.commits} empty={empty} />
        </>
      )}
      {report.unknown.length > 0 && (
        <p role="status" className="text-sm break-keep">
          <span className="font-semibold">확인 불가</span> {report.unknown.join(", ")}
        </p>
      )}
    </div>
  );
}

export default function GameRoom() {
  const isLoggedIn = useRequireLogin();
  const [reloads, setReloads] = useState(0);
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const loading = loaded?.key !== reloads;

  useEffect(() => {
    if (!isLoggedIn) return;
    let active = true;
    const finish = (report: DevReport | null, error: string) => {
      if (active) setLoaded({ key: reloads, report, error });
    };
    authFetch("/admin/game/report")
      .then(async (response) => {
        const body = await response.json().catch(() => null);
        if (response.ok && body) finish(body as DevReport, "");
        else finish(null, typeof body?.detail === "string" ? body.detail : "개발 보고를 불러오지 못했습니다.");
      })
      .catch(() => finish(null, "백엔드 서버에 연결할 수 없습니다."));
    return () => {
      active = false;
    };
  }, [isLoggedIn, reloads]);

  if (!isLoggedIn) return null;

  return (
    <>
      <div className="flex flex-wrap items-center gap-3">
        <AgentAvatar emblem="game" className="size-10 shrink-0" />
        <h1 className="text-xl font-bold tracking-tight">게임 개발실</h1>
        <Button variant="ghost" size="sm" className="ml-auto" asChild>
          <Link href="/admin">
            <ArrowLeft aria-hidden="true" />
            오피스로 돌아가기
          </Link>
        </Button>
      </div>

      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_280px]">
        <Card>
          <CardHeader className="flex items-start justify-between gap-3">
            <div className="space-y-1">
              <CardTitle>지난밤 개발 보고</CardTitle>
              <CardDescription className="break-keep">
                전날 저녁 6시부터 아침 7시까지의 커밋, PR, 이슈입니다.
              </CardDescription>
            </div>
            <Button variant="outline" size="sm" disabled={loading} onClick={() => setReloads((count) => count + 1)}>
              <RefreshCw aria-hidden="true" />
              새로고침
            </Button>
          </CardHeader>
          <CardContent>
            {loading ? (
              <p className="text-muted-foreground text-sm">GitHub를 확인하는 중…</p>
            ) : loaded?.report ? (
              <Report report={loaded.report} />
            ) : (
              <p role="alert" className="text-destructive text-sm break-keep">
                {loaded?.error}
              </p>
            )}
          </CardContent>
        </Card>

        {/* 사용량을 알려 줄 AI 서비스가 아직 연결되지 않아 숫자를 지어내지 않고 확인 불가로 둔다. */}
        <Card>
          <CardHeader>
            <CardTitle>토큰</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <dl className="space-y-2">
              {["사용량", "남은 양"].map((label) => (
                <div key={label} className="flex justify-between gap-3">
                  <dt className="text-muted-foreground">{label}</dt>
                  <dd className="font-semibold">확인 불가</dd>
                </div>
              ))}
            </dl>
            <p className="text-muted-foreground text-xs break-keep">사용량을 읽어 올 AI 서비스가 아직 연결되지 않았습니다.</p>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
