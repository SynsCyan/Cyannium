"use client";

import { useEffect, useState } from "react";
import { MoveHorizontal } from "lucide-react";
import { featureLabel } from "@/components/titanic/feature-labels";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { apiUrl } from "@/lib/api";

// 백엔드 GET /titanic/train 응답 구조. 키는 TrainPassengersResponse와 일치해야 한다.
type TrainColumn = { key: string; column_name: string };
type TrainRow = Record<string, string | number | null>;
type TrainResponse = { columns: TrainColumn[]; rows: TrainRow[] };

const ALL_COLUMNS = "all";
const PAGE_SIZE = 20;

function isTrainResponse(value: unknown): value is TrainResponse {
  return (
    typeof value === "object" &&
    value !== null &&
    "columns" in value &&
    "rows" in value &&
    Array.isArray(value.columns) &&
    Array.isArray(value.rows)
  );
}

export default function TrainTable() {
  const [data, setData] = useState<TrainResponse | null>(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [column, setColumn] = useState(ALL_COLUMNS);
  const [query, setQuery] = useState("");
  const [missingOnly, setMissingOnly] = useState(false);
  const [page, setPage] = useState(1);

  useEffect(() => {
    let cancelled = false;

    async function fetchPassengers() {
      try {
        const response = await fetch(apiUrl("/titanic/train"));
        const body: unknown = await response.json().catch(() => null);
        if (cancelled) return;
        if (!response.ok || !isTrainResponse(body)) {
          setErrorMessage("학습 데이터를 불러오지 못했습니다.");
          return;
        }
        setData(body);
      } catch {
        if (!cancelled) setErrorMessage("백엔드 서버에 연결할 수 없습니다.");
      }
    }

    fetchPassengers();
    return () => {
      cancelled = true;
    };
  }, []);

  if (errorMessage) {
    return <p className="text-destructive text-sm">{errorMessage}</p>;
  }

  if (!data) {
    return <p className="text-muted-foreground text-sm">불러오는 중…</p>;
  }

  // 검색어와 결측 조건은 선택한 열에만 적용한다. 전체 열이면 한 열이라도 맞으면 된다.
  const searchKeys =
    column === ALL_COLUMNS ? data.columns.map(({ key }) => key) : [column];
  const keyword = query.trim().toLowerCase();
  const rows = data.rows.filter(
    (row) =>
      (!keyword ||
        searchKeys.some((key) =>
          String(row[key] ?? "").toLowerCase().includes(keyword),
        )) &&
      (!missingOnly || searchKeys.some((key) => row[key] === null)),
  );
  const pageCount = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const visibleRows = rows.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        <Select
          value={column}
          onValueChange={(value) => {
            setColumn(value);
            setPage(1);
          }}
        >
          <SelectTrigger
            className="w-full rounded-xl px-3 data-[size=default]:h-9 sm:w-40"
            aria-label="검색할 열"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL_COLUMNS}>전체 열</SelectItem>
            {data.columns.map(({ key, column_name }) => (
              <SelectItem key={key} value={key}>
                {featureLabel(key, column_name)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Input
          type="search"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setPage(1);
          }}
          placeholder="검색어 입력"
          aria-label="검색어"
          className="h-9 flex-1 px-3"
        />
        <Button
          variant={missingOnly ? "default" : "outline"}
          size="lg"
          className="px-4"
          aria-pressed={missingOnly}
          onClick={() => {
            setMissingOnly((previous) => !previous);
            setPage(1);
          }}
        >
          결측만
        </Button>
      </div>

      <div className="flex items-center justify-between gap-3">
        <p className="text-sm tabular-nums" aria-live="polite">
          {rows.length}명 · {page} / {pageCount} 페이지
        </p>
        <p className="text-muted-foreground hidden items-center gap-1 text-xs sm:flex">
          <MoveHorizontal className="size-4" aria-hidden="true" />
          좌우로 스크롤해 모든 열을 확인하세요.
        </p>
        <div className="flex gap-2">
          <Button
            variant="outline"
            className="px-3"
            disabled={page <= 1}
            onClick={() => setPage(page - 1)}
          >
            이전
          </Button>
          <Button
            variant="outline"
            className="px-3"
            disabled={page >= pageCount}
            onClick={() => setPage(page + 1)}
          >
            다음
          </Button>
        </div>
      </div>

      <div
        className="border-border overflow-x-auto rounded-2xl border"
        tabIndex={0}
        role="region"
        aria-label="train.csv 원본 표"
      >
        <table className="w-full text-sm">
          <thead className="bg-muted">
            <tr>
              {data.columns.map(({ key, column_name }) => (
                <th
                  key={key}
                  scope="col"
                  className="px-3 py-3 text-left font-semibold whitespace-nowrap"
                >
                  {featureLabel(key, column_name)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {visibleRows.map((row) => (
              <tr key={row.passenger_id} className="border-border border-t">
                {data.columns.map(({ key }) => (
                  <td
                    key={key}
                    className={`px-3 py-2.5 tabular-nums ${key === "name" ? "min-w-48" : "whitespace-nowrap"}`}
                  >
                    {row[key] ?? (
                      <span className="text-muted-foreground">결측</span>
                    )}
                  </td>
                ))}
              </tr>
            ))}
            {visibleRows.length === 0 && (
              <tr className="border-border border-t">
                <td
                  colSpan={data.columns.length}
                  className="text-muted-foreground px-3 py-6"
                >
                  조건에 맞는 승객이 없습니다.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
