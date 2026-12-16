"use client";

import { useEffect, useState, type ReactNode } from "react";
import { apiUrl } from "@/lib/api";

// 백엔드 GET /titanic/sub-features 응답 구조. 키는 TitanicService.extract_sub_features()와 일치해야 한다.
type GroupStats = {
  passenger_count: number;
  survivor_count: number;
  survival_rate: number;
};

type TitleGroup = GroupStats & {
  title: string;
  title_code: number;
};

type BandGroup = GroupStats & {
  min_value: number | null;
  max_value: number | null;
};

type SubFeaturesResponse = {
  titles: TitleGroup[];
  age_bands: (BandGroup & { age_band: number })[];
  fare_bands: (BandGroup & { fare_band: number })[];
};

// 화면 표시용 한글 레이블. 코드는 백엔드 Passenger.encode_* 반환값이다.
const TITLE_GROUP_LABELS: Record<number, string> = {
  1: "Mr · 성인 남성",
  2: "Miss · 미혼 여성",
  3: "Mrs · 기혼 여성",
  4: "Master · 남자아이",
  5: "성직자",
  6: "의사·박사·군인",
  7: "귀족",
};

const AGE_BAND_LABELS: Record<number, string> = {
  0: "모름",
  1: "유아기",
  2: "청소년기",
  3: "청년",
  4: "중년",
  5: "노년",
};

const FARE_BAND_LABELS: Record<number, string> = {
  1: "상",
  2: "중",
  3: "하",
};

function isSubFeaturesResponse(value: unknown): value is SubFeaturesResponse {
  return (
    typeof value === "object" &&
    value !== null &&
    "titles" in value &&
    "age_bands" in value &&
    "fare_bands" in value &&
    Array.isArray(value.titles) &&
    Array.isArray(value.age_bands) &&
    Array.isArray(value.fare_bands)
  );
}

function formatRange(group: BandGroup, unit: string, digits: number): string {
  if (group.min_value === null || group.max_value === null) return "결측";
  return `${group.min_value.toFixed(digits)} ~ ${group.max_value.toFixed(digits)}${unit}`;
}

function BreakdownTable({
  title,
  columns,
  rows,
}: {
  title: string;
  columns: string[];
  rows: { key: string; cells: ReactNode[] }[];
}) {
  return (
    <section className="space-y-2">
      <h3 className="text-sm font-semibold">{title}</h3>
      <div className="border-border overflow-x-auto rounded-xl border">
        <table className="w-full text-sm">
          <thead className="bg-muted/60">
            <tr>
              {columns.map((column) => (
                <th
                  key={column}
                  scope="col"
                  className="text-muted-foreground px-3 py-2 text-left font-medium whitespace-nowrap"
                >
                  {column}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(({ key, cells }) => (
              <tr key={key} className="border-border border-t">
                {cells.map((cell, index) => (
                  <td
                    key={columns[index]}
                    className="px-3 py-2 whitespace-nowrap tabular-nums"
                  >
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function statCells(group: GroupStats): ReactNode[] {
  return [
    `${group.passenger_count}명`,
    `${group.survivor_count}명`,
    `${group.survival_rate}%`,
  ];
}

const STAT_COLUMNS = ["인원", "생존자", "생존율"];

export default function SubFeatureTables() {
  const [subFeatures, setSubFeatures] = useState<SubFeaturesResponse | null>(
    null,
  );
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function fetchSubFeatures() {
      try {
        const response = await fetch(apiUrl("/titanic/sub-features"));
        const data: unknown = await response.json().catch(() => null);
        if (cancelled) return;
        if (!response.ok || !isSubFeaturesResponse(data)) {
          setErrorMessage("서브 피처 정보를 불러오지 못했습니다.");
          return;
        }
        setSubFeatures(data);
      } catch {
        if (!cancelled) setErrorMessage("백엔드 서버에 연결할 수 없습니다.");
      }
    }

    fetchSubFeatures();
    return () => {
      cancelled = true;
    };
  }, []);

  if (errorMessage) {
    return <p className="text-destructive text-sm">{errorMessage}</p>;
  }

  if (!subFeatures) {
    return <p className="text-muted-foreground text-sm">불러오는 중…</p>;
  }

  return (
    <div className="grid grid-cols-1 gap-6">
      <BreakdownTable
        title="타이틀(Title) · 이름에서 추출"
        columns={["타이틀", "그룹", ...STAT_COLUMNS]}
        rows={subFeatures.titles.map((group) => ({
          key: group.title,
          cells: [
            group.title,
            TITLE_GROUP_LABELS[group.title_code] ?? group.title_code,
            ...statCells(group),
          ],
        }))}
      />

      <div className="grid grid-cols-1 gap-6">
        <BreakdownTable
          title="나이대(AgeBand)"
          columns={["나이대", "나이 범위", ...STAT_COLUMNS]}
          rows={subFeatures.age_bands.map((group) => ({
            key: String(group.age_band),
            cells: [
              AGE_BAND_LABELS[group.age_band] ?? group.age_band,
              formatRange(group, "세", 0),
              ...statCells(group),
            ],
          }))}
        />

        <BreakdownTable
          title="운임밴드(FareBand) · 인원수 기준 3등분"
          columns={["밴드", "운임 범위", ...STAT_COLUMNS]}
          rows={subFeatures.fare_bands.map((group) => ({
            key: String(group.fare_band),
            cells: [
              FARE_BAND_LABELS[group.fare_band] ?? group.fare_band,
              formatRange(group, "", 2),
              ...statCells(group),
            ],
          }))}
        />
      </div>
    </div>
  );
}
