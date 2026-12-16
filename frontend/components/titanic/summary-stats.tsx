"use client";

import { useEffect, useState } from "react";
import { ChevronDown } from "lucide-react";
import TrainTable from "@/components/titanic/train-table";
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
  const [trainOpen, setTrainOpen] = useState(false);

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
    <div className="space-y-6">
      <div className="grid gap-3 sm:grid-cols-2">
        {DATA_SUMMARY.map(({ key, label, unit }) => {
          const content = (
            <>
              <span className="text-muted-foreground block text-sm">
                {label}
              </span>
              <span className="mt-1 block text-2xl font-bold tracking-tight">
                {summaryStats ? `${summaryStats[key]}${unit}` : "-"}
              </span>
            </>
          );

          // 학습 데이터 카드를 누르면 아래에 train.csv 원본 표를 펼친다.
          return key === "count" ? (
            <button
              key={key}
              type="button"
              aria-expanded={trainOpen}
              aria-controls="train-data"
              onClick={() => setTrainOpen((previous) => !previous)}
              className={`hover:bg-muted/60 focus-visible:ring-ring/50 relative rounded-2xl border p-3 text-left transition-colors outline-none focus-visible:ring-3 ${trainOpen ? "border-foreground" : "border-border"}`}
            >
              {content}
              <ChevronDown
                aria-hidden="true"
                className={`absolute top-3.5 right-3 size-4 transition-transform ${trainOpen ? "rotate-180" : ""}`}
              />
            </button>
          ) : (
            <div key={key} className="border-border rounded-2xl border p-3">
              {content}
            </div>
          );
        })}
      </div>

      <div id="train-data" hidden={!trainOpen}>
        {trainOpen && (
          <>
            <h3 className="mb-3 text-base font-semibold">train.csv 원본</h3>
            <TrainTable />
          </>
        )}
      </div>
    </div>
  );
}
