"use client";

import { useEffect, useState } from "react";
import { apiUrl } from "@/lib/api";

type SummaryStat = {
  label: string;
  value: string | number;
};

const INITIAL_SUMMARY_STATS: SummaryStat[] = [
  { label: "학습 데이터", value: 0 },
  { label: "테스트 데이터", value: 0 },
  { label: "학습 데이터 생존자", value: 0 },
  { label: "학습 데이터 생존율", value: 0 },
];

export default function SummaryStats() {
  const [summaryStats, setSummaryStats] = useState<SummaryStat[]>(
    INITIAL_SUMMARY_STATS
  );

  useEffect(() => {
    let cancelled = false;

    async function fetchTitanicStats() {
      try {
        const response = await fetch(apiUrl("/titanic"));
        if (!response.ok) return;

        const data = await response.json().catch(() => null);
        if (!cancelled && Array.isArray(data?.summary_stats)) {
          setSummaryStats(data.summary_stats);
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
      {summaryStats.map((stat) => (
        <div
          key={stat.label}
          className="border-border flex flex-col justify-between rounded-xl border p-4"
        >
          <p className="text-muted-foreground text-xs leading-snug">
            {stat.label}
          </p>
          <p className="mt-2 text-2xl font-bold tracking-tight">{stat.value}</p>
        </div>
      ))}
    </section>
  );
}
