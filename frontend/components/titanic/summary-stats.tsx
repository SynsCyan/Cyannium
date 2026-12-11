"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { apiUrl } from "@/lib/api";

// key는 백엔드 TitanicService.extract_train_data()가 반환하는 영어 키와 반드시 일치해야 한다.
const DATA_SUMMARY = [
  { label: "학습 데이터", key: "count", unit: "명" },
  { label: "테스트 데이터", key: "test_count", unit: "명" },
  { label: "학습 데이터 생존자", key: "survivor_count", unit: "명" },
  { label: "학습 데이터 생존율", key: "survival_rate", unit: "%" },
] as const;

type TitanicSummary = Record<(typeof DATA_SUMMARY)[number]["key"], number>;

function isTitanicSummary(value: unknown): value is TitanicSummary {
  if (typeof value !== "object" || value === null) return false;
  const record = value as Record<string, unknown>;
  return DATA_SUMMARY.every(({ key }) => typeof record[key] === "number");
}

export default function SummaryStats() {
  const [summaryStats, setSummaryStats] = useState<TitanicSummary | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function fetchTitanicStats() {
      try {
        const response = await fetch(apiUrl("/titanic"));
        if (!response.ok) return;

        const data: unknown = await response.json().catch(() => null);
        const stats =
          typeof data === "object" && data !== null && "summary_stats" in data
            ? data.summary_stats
            : null;
        if (!cancelled && isTitanicSummary(stats)) {
          setSummaryStats(stats);
        }
      } catch {
        // 백엔드 미연결 시 기본값 유지
      }
    }

    fetchTitanicStats();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <section
      aria-label="데이터 요약"
      className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4"
    >
      {DATA_SUMMARY.map(({ key, label, unit }) => {
        const content = (
          <>
            <p className="text-muted-foreground text-xs leading-snug">{label}</p>
            <p className="mt-2 text-2xl font-bold tracking-tight">
              {summaryStats ? `${summaryStats[key]}${unit}` : 0}
            </p>
          </>
        );
        const cardClassName =
          "border-border flex flex-col justify-between rounded-xl border p-4";

        return key === "count" ? (
          <Link
            key={key}
            href="/titanic/train"
            className={`${cardClassName} hover:bg-muted/60 transition-colors`}
          >
            {content}
          </Link>
        ) : (
          <div key={key} className={cardClassName}>
            {content}
          </div>
        );
      })}
    </section>
  );
}
