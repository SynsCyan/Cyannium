"use client";

import { useEffect, useState } from "react";
import { Progress } from "@/components/ui/progress";
import { apiUrl } from "@/lib/api";

// 백엔드 GET /titanic/learning 응답 구조. 키는 LearningResponse와 일치해야 한다.
type StrategyScore = {
  strategy: string;
  accuracy: number;
};

function isLearningResponse(
  value: unknown,
): value is { scores: StrategyScore[] } {
  return (
    typeof value === "object" &&
    value !== null &&
    "scores" in value &&
    Array.isArray(value.scores)
  );
}

export default function ModelMetrics() {
  const [scores, setScores] = useState<StrategyScore[] | null>(null);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function fetchScores() {
      try {
        const response = await fetch(apiUrl("/titanic/learning"));
        const data: unknown = await response.json().catch(() => null);
        if (cancelled) return;
        if (!response.ok || !isLearningResponse(data)) {
          setErrorMessage("알고리즘 성능을 불러오지 못했습니다.");
          return;
        }
        // 정확도가 높은 순서로 보여 준다.
        setScores([...data.scores].sort((a, b) => b.accuracy - a.accuracy));
      } catch {
        if (!cancelled) setErrorMessage("백엔드 서버에 연결할 수 없습니다.");
      }
    }

    fetchScores();
    return () => {
      cancelled = true;
    };
  }, []);

  if (errorMessage) {
    return <p className="text-destructive mt-5 text-sm">{errorMessage}</p>;
  }

  if (!scores) {
    return (
      <p className="text-muted-foreground mt-5 text-sm">모델 학습 중…</p>
    );
  }

  return (
    <div className="mt-5 space-y-4">
      {scores.map(({ strategy, accuracy }) => {
        const percent = Number((accuracy * 100).toFixed(1));
        return (
          <div key={strategy} className="space-y-1.5">
            <div className="flex items-center justify-between text-sm">
              <span>{strategy}</span>
              <span className="font-medium tabular-nums">
                {percent.toFixed(1)}%
              </span>
            </div>
            <Progress
              value={percent}
              aria-label={`${strategy} 정확도`}
              className="h-2 *:data-[slot=progress-indicator]:bg-teal-700 dark:*:data-[slot=progress-indicator]:bg-teal-600"
            />
          </div>
        );
      })}
    </div>
  );
}
