"use client";

import { useState, type FormEvent } from "react";
import { RotateCcw, Send, SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { apiUrl } from "@/lib/api";

// 값은 백엔드 AllocationRequest의 strategy와 같다.
const STRATEGIES = [
  { value: "equal", label: "균등 배분" },
  { value: "proportional", label: "비례 배분" },
  { value: "weighted", label: "가중치 배분" },
  { value: "greedy", label: "탐욕법" },
  { value: "integer_programming", label: "정수계획법" },
];

const SLIDER_STEP = 10;
const SLIDERS = [
  { key: "target", label: "신규 설치 목표(대)", min: 0, max: 5000 },
  { key: "minimum", label: "자치구별 최소(대)", min: 0, max: 200 },
  { key: "maximum", label: "자치구별 최대(대)", min: 0, max: 200 },
] as const;

const DEFAULTS = {
  year: "2027",
  target: 1000,
  minimum: 10,
  maximum: 150,
  strategy: "integer_programming",
};

/** 백엔드 AllocationResult */
export type AllocationResult = {
  year: number;
  strategy: string;
  allocations: Record<string, number>;
  current_arrest_rate: number;
  expected_arrest_rate: number;
};

// 예상 검거율이 최대가 되는 배분을 찾는 전략
const OPTIMAL_STRATEGIES = ["greedy", "integer_programming"];

function formatRate(rate: number) {
  return `${(rate * 100).toFixed(2)}%`;
}

async function sendSettings(
  settings: typeof DEFAULTS
): Promise<AllocationResult> {
  let response: Response;
  try {
    response = await fetch(apiUrl("/seoul/allocation"), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        year: Number(settings.year),
        target_count: settings.target,
        min_per_district: settings.minimum,
        max_per_district: settings.maximum,
        strategy: settings.strategy,
      }),
    });
  } catch {
    throw new Error("백엔드에 연결할 수 없습니다.");
  }
  if (response.ok) return response.json();
  const data = await response.json().catch(() => null);
  throw new Error(
    typeof data?.detail === "string" ? data.detail : "입력값을 확인해 주세요."
  );
}

function AllocationSummary({ result }: { result: AllocationResult }) {
  const strategy = STRATEGIES.find(({ value }) => value === result.strategy);
  const allocations = Object.entries(result.allocations).sort(
    ([, a], [, b]) => b - a
  );

  return (
    <div className="mt-2">
      <p className="text-sm font-semibold text-emerald-700 dark:text-emerald-400">
        {result.year}년{" "}
        {OPTIMAL_STRATEGIES.includes(result.strategy)
          ? "검거율을 최대로 하는 구별 배분"
          : "구별 배분"}{" "}
        ({strategy?.label})
      </p>
      <p className="mt-1">
        예상 검거율 {formatRate(result.current_arrest_rate)} →{" "}
        <strong>{formatRate(result.expected_arrest_rate)}</strong>
      </p>
      <ol className="mt-3 grid grid-cols-2 gap-x-5 gap-y-1 sm:grid-cols-3 lg:grid-cols-5">
        {allocations.map(([name, count]) => (
          <li
            key={name}
            className="border-border flex justify-between gap-2 border-b py-1"
          >
            <span>{name}</span>
            <span className="font-semibold tabular-nums">
              {count.toLocaleString("ko-KR")}대
            </span>
          </li>
        ))}
      </ol>
      <p className="text-muted-foreground mt-3 leading-relaxed">
        CCTV를 늘린 비율에 따라 미검거가 줄어든다고 가정한 계산입니다. 실제
        자료에서는 CCTV와 검거율의 관계가 뚜렷하지 않아 예측으로 쓸 수 없습니다.
      </p>
    </div>
  );
}

export default function SimulationSettings({
  result,
  onResultChange,
}: {
  result: AllocationResult | null;
  onResultChange: (result: AllocationResult | null) => void;
}) {
  const [settings, setSettings] = useState(DEFAULTS);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function clearResult() {
    onResultChange(null);
    setError(null);
  }

  function change(values: Partial<typeof DEFAULTS>) {
    setSettings((previous) => ({ ...previous, ...values }));
    clearResult();
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSending(true);
    clearResult();
    try {
      onResultChange(await sendSettings(settings));
    } catch (error) {
      setError(error instanceof Error ? error.message : "전송하지 못했습니다.");
    } finally {
      setSending(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      aria-labelledby="simulation-title"
      className="border-border bg-card rounded-2xl border p-5"
    >
      <h2
        id="simulation-title"
        className="flex items-center gap-2 text-lg font-bold"
      >
        <SlidersHorizontal className="size-4" aria-hidden="true" />
        시뮬레이션 설정
      </h2>

      <fieldset
        disabled={sending}
        className="mt-4 grid gap-x-5 gap-y-5 sm:grid-cols-2 lg:grid-cols-3"
      >
        <div className="space-y-2">
          <Label htmlFor="simulation-year">배분 연도</Label>
          <Input
            id="simulation-year"
            type="number"
            min={2026}
            max={2100}
            required
            value={settings.year}
            onChange={(event) => change({ year: event.target.value })}
          />
        </div>

        {SLIDERS.map(({ key, label, min, max }) => (
          <div key={key} className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <Label htmlFor={`simulation-${key}`}>{label}</Label>
              <span className="text-sm font-medium tabular-nums">
                {settings[key].toLocaleString("ko-KR")}
              </span>
            </div>
            <input
              id={`simulation-${key}`}
              type="range"
              min={min}
              max={max}
              step={SLIDER_STEP}
              value={settings[key]}
              onChange={(event) =>
                change({ [key]: event.target.valueAsNumber })
              }
              className="h-8 w-full cursor-pointer accent-emerald-700"
            />
          </div>
        ))}

        <div className="space-y-2 lg:col-span-2">
          <Label htmlFor="simulation-strategy">배분 전략</Label>
          <Select
            value={settings.strategy}
            onValueChange={(strategy) => change({ strategy })}
          >
            <SelectTrigger id="simulation-strategy" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {STRATEGIES.map(({ value, label }) => (
                <SelectItem key={value} value={value}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </fieldset>

      <div className="border-border mt-5 flex flex-wrap items-start justify-between gap-x-8 gap-y-3 border-t pt-4">
        <div className="min-w-0 flex-1 basis-80 text-xs break-keep">
          <p className="text-muted-foreground">
            서울 25개 구 · 전송하면 배분 결과가 여기와 아래 지도에 나옵니다.
          </p>
          <div role="status" className="mt-1 min-h-4">
            {error && <p className="text-destructive font-medium">{error}</p>}
            {result && <AllocationSummary result={result} />}
          </div>
        </div>
        <div className="flex gap-2">
          <Button
            type="button"
            variant="outline"
            size="lg"
            disabled={sending}
            onClick={() => change(DEFAULTS)}
          >
            <RotateCcw aria-hidden="true" />
            초기화
          </Button>
          <Button
            type="submit"
            size="lg"
            disabled={sending}
            className="bg-emerald-800 text-white hover:bg-emerald-900"
          >
            <Send aria-hidden="true" />
            {sending ? "전송 중…" : "전송"}
          </Button>
        </div>
      </div>
    </form>
  );
}
