"use client";

import { useEffect, useState } from "react";
import { CircleAlert, CircleCheck, GitCommitHorizontal, ListTodo } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { authFetch } from "@/lib/auth-fetch";
import type { DevReport, DevReportList, ReportItem } from "./dev-report-types";

const WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"];

function dayLabel(date: string) {
  const [, month, day] = date.split("-").map(Number);
  const weekday = WEEKDAYS[new Date(`${date}T00:00:00+09:00`).getUTCDay()];
  return `${month}/${day} (${weekday})`;
}

const SECTIONS: {
  key: "done" | "not_done" | "next";
  label: string;
  empty: string;
  Icon: LucideIcon;
  tone: string;
}[] = [
  { key: "done", label: "되는 것", empty: "이날 합친 커밋이 없어요.", Icon: CircleCheck, tone: "text-primary" },
  { key: "not_done", label: "안 되는 것", empty: "적힌 문제가 없어요.", Icon: CircleAlert, tone: "text-amber-500" },
  { key: "next", label: "다음 할 일", empty: "아직 정한 다음 할 일이 없어요.", Icon: ListTodo, tone: "text-sky-500" },
];

function Item({ item }: { item: ReportItem }) {
  return (
    <li className="flex items-start justify-between gap-3 py-1.5 text-sm">
      <span className="break-keep">{item.text}</span>
      {item.commit && (
        <a
          href={item.url}
          target="_blank"
          rel="noreferrer"
          className="text-muted-foreground hover:text-primary focus-visible:ring-ring inline-flex shrink-0 items-center gap-1 rounded font-mono text-xs outline-none focus-visible:ring-2"
          aria-label={`근거 커밋 ${item.commit} 열기`}
        >
          <GitCommitHorizontal aria-hidden="true" className="size-3.5" />
          {item.commit}
        </a>
      )}
    </li>
  );
}

function ReportView({ report }: { report: DevReport }) {
  return (
    <div className="space-y-4">
      <div className="space-y-1">
        <p className="text-muted-foreground font-mono text-xs">{report.period}</p>
        <h3 className="text-lg font-bold tracking-tight break-keep">{report.title || dayLabel(report.date)}</h3>
      </div>
      <div className="grid gap-3 lg:grid-cols-3">
        {SECTIONS.map(({ key, label, empty, Icon, tone }) => (
          <section key={key} className="border-border bg-surface-subtle rounded-xl border p-3">
            <h4 className="flex items-center gap-1.5 text-sm font-semibold">
              <Icon aria-hidden="true" className={`size-4 ${tone}`} />
              {label}
              <span className="text-muted-foreground font-normal">{report[key].length}</span>
            </h4>
            {report[key].length ? (
              <ul className="divide-border mt-1 divide-y">
                {report[key].map((item, index) => (
                  <Item key={`${item.commit}-${index}`} item={item} />
                ))}
              </ul>
            ) : (
              <p className="text-muted-foreground mt-2 text-sm">{empty}</p>
            )}
          </section>
        ))}
      </div>
    </div>
  );
}

// 게임 개발실 게시판: 날마다 쌓이는 개발 보고(되는 것·안 되는 것·다음 할 일·근거 커밋)를 보여 준다.
export default function DevReportBoard() {
  const [reports, setReports] = useState<DevReport[] | null>(null);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState("");

  useEffect(() => {
    let active = true;
    authFetch("/admin/dev-reports?limit=30")
      .then(async (response) => {
        const body = (await response.json().catch(() => null)) as DevReportList | null;
        if (!active) return;
        if (response.ok && body) {
          setReports(body.reports);
          setSelected(body.reports[0]?.date ?? "");
        } else setError("개발 보고를 불러오지 못했습니다.");
      })
      .catch(() => active && setError("개발 보고를 불러오지 못했습니다."));
    return () => {
      active = false;
    };
  }, []);

  const report = reports?.find(({ date }) => date === selected);
  const totalCommits = reports?.reduce((sum, { commit_count }) => sum + commit_count, 0) ?? 0;

  return (
    <Card id="dev-report">
      <CardContent className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className="text-primary font-mono text-xs font-semibold tracking-widest">DEV REPORT</p>
            <h2 className="text-xl font-bold tracking-tight">개발 보고 게시판</h2>
          </div>
          {reports && reports.length > 0 && (
            <p className="text-muted-foreground text-sm">
              {dayLabel(reports[reports.length - 1].date)}부터 {reports.length}일 · 커밋 {totalCommits}개
            </p>
          )}
        </div>

        {error && <p className="text-destructive text-sm">{error}</p>}
        {!reports && !error && <p className="text-muted-foreground text-sm">불러오는 중…</p>}
        {reports && reports.length === 0 && <p className="text-muted-foreground text-sm">아직 쌓인 보고가 없어요.</p>}

        {reports && reports.length > 0 && (
          <>
            <div className="flex gap-1.5 overflow-x-auto pb-1" role="group" aria-label="보고 날짜">
              {reports.map(({ date, commit_count }) => (
                <button
                  key={date}
                  type="button"
                  aria-pressed={selected === date}
                  onClick={() => setSelected(date)}
                  className="border-border text-muted-foreground hover:text-foreground aria-pressed:border-primary aria-pressed:bg-mint-badge aria-pressed:text-mint-ink focus-visible:ring-ring shrink-0 cursor-pointer rounded-lg border px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap outline-none focus-visible:ring-2"
                >
                  {dayLabel(date)}
                  <span className="ml-1 font-mono font-normal opacity-70">{commit_count}</span>
                </button>
              ))}
            </div>
            {report && <ReportView report={report} />}
          </>
        )}
      </CardContent>
    </Card>
  );
}
