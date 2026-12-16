"use client";

import { useEffect, useState } from "react";
import { apiUrl } from "@/lib/api";

// 백엔드 GET /titanic/learning 응답 구조. 키는 LearningResponse와 일치해야 한다.
type LearningResponse = { scores: { strategy: string; accuracy: number }[] };
// 백엔드 GET /titanic 응답 중 기준선 계산에 쓰는 값
type SummaryResponse = {
  summary_stats: { count: number; survivor_count: number };
};

const COLUMNS = ["순위", "알고리즘", "정확도"];

async function fetchJson<T>(path: string): Promise<T> {
  const response = await fetch(apiUrl(path));
  if (!response.ok) throw new Error(`${path}: ${response.status}`);
  return response.json() as Promise<T>;
}

export default function ScoreTable() {
  const [rows, setRows] = useState<string[][] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function fetchScores() {
      try {
        const [{ scores }, { summary_stats: summary }] = await Promise.all([
          fetchJson<LearningResponse>("/titanic/learning"),
          fetchJson<SummaryResponse>("/titanic"),
        ]);
        // 모두 사망으로 예측하면 실제 사망자 비율만큼 맞는다.
        const baseline = 1 - summary.survivor_count / summary.count;
        const ranked = [...scores].sort((a, b) => b.accuracy - a.accuracy);
        if (cancelled) return;
        setRows([
          ...ranked.map(({ strategy, accuracy }, index) => [
            String(index + 1),
            strategy,
            accuracy.toFixed(4),
          ]),
          ["-", "기준선(전원 사망 예측)", `약 ${baseline.toFixed(3)}`],
        ]);
      } catch {
        if (!cancelled) setFailed(true);
      }
    }

    fetchScores();
    return () => {
      cancelled = true;
    };
  }, []);

  if (failed) {
    return (
      <p className="text-destructive text-sm">
        알고리즘 성능을 불러오지 못했습니다.
      </p>
    );
  }

  if (!rows) {
    return <p className="text-muted-foreground text-sm">모델 학습 중…</p>;
  }

  return (
    <div className="border-border max-w-md overflow-x-auto rounded-2xl border">
      <table className="w-full text-sm">
        <thead className="bg-muted">
          <tr>
            {COLUMNS.map((column) => (
              <th
                key={column}
                scope="col"
                className="border-border border-l px-4 py-2.5 text-center font-semibold whitespace-nowrap first:border-l-0"
              >
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((cells) => (
            <tr key={cells[1]} className="border-border border-t">
              {cells.map((cell, index) => (
                <td
                  key={COLUMNS[index]}
                  className="border-border border-l px-4 py-2.5 whitespace-nowrap tabular-nums first:border-l-0"
                >
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
