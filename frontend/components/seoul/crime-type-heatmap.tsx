"use client";

import { useState } from "react";
import { HEAT_STOPS, heatStyle } from "./heat-color";
import HeatLegend from "./heat-legend";
import { CRIME_COUNTS, CRIME_TYPES } from "./seoul-crime-types-data";

const numberFormat = new Intl.NumberFormat("ko-KR");

const ROWS = Object.entries(CRIME_COUNTS)
  .map(([name, counts]) => ({
    name,
    counts,
    total: counts.reduce((sum, count) => sum + count, 0),
  }))
  .sort((a, b) => b.total - a.total);

// 유형마다 건수 차이가 커서, 색은 같은 유형 안에서만 비교한다.
const HIGHEST = CRIME_TYPES.map((_, type) =>
  Math.max(...ROWS.map(({ counts }) => counts[type]))
);

export default function CrimeTypeHeatmap() {
  const [active, setActive] = useState<{ row: number; type: number } | null>(
    null
  );
  const activeRow = active && ROWS[active.row];

  return (
    <section aria-labelledby="crime-heatmap-title">
      <h2 id="crime-heatmap-title" className="text-lg font-bold">
        자치구별 범죄 유형 히트맵
      </h2>
      <p className="text-muted-foreground mt-1 text-sm leading-relaxed break-keep">
        2021년 5대 범죄 발생 건수입니다. 색은 유형마다 가장 많은 구를 기준으로
        칠했으므로 세로 방향으로 비교해 주세요. 구는 합계가 많은 순서입니다.
      </p>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
        <p className="min-h-5 text-sm break-keep">
          {active && activeRow ? (
            <>
              <strong>
                {activeRow.name} {CRIME_TYPES[active.type]}{" "}
                {numberFormat.format(activeRow.counts[active.type])}건
              </strong>{" "}
              가장 많은 구의{" "}
              {Math.round(
                (activeRow.counts[active.type] / HIGHEST[active.type]) * 100
              )}
              %
            </>
          ) : (
            <span className="text-muted-foreground">
              칸에 마우스를 올리거나 누르면 비율이 나옵니다.
            </span>
          )}
        </p>
        <HeatLegend stops={HEAT_STOPS} low="0건" high="유형별 최댓값" />
      </div>

      <div className="mt-3 overflow-x-auto">
        <table
          className="w-full min-w-120 table-fixed border-separate border-spacing-0.5 text-center text-sm tabular-nums"
          onPointerLeave={() => setActive(null)}
        >
          <caption className="sr-only">자치구별 5대 범죄 발생 건수</caption>
          <thead>
            <tr className="text-xs">
              <td className="w-20" />
              {CRIME_TYPES.map((type) => (
                <th
                  key={type}
                  scope="col"
                  className="px-1 pb-2 align-bottom font-medium break-keep"
                >
                  {type}
                </th>
              ))}
              <th scope="col" className="w-16 pb-2 align-bottom font-medium">
                합계
              </th>
            </tr>
          </thead>
          <tbody>
            {ROWS.map(({ name, counts, total }, row) => (
              <tr key={name}>
                <th
                  scope="row"
                  className="bg-background sticky left-0 pr-2 text-right text-xs font-medium"
                >
                  {name}
                </th>
                {counts.map((count, type) => (
                  <td
                    key={CRIME_TYPES[type]}
                    style={heatStyle(count / HIGHEST[type], HEAT_STOPS)}
                    onPointerEnter={() => setActive({ row, type })}
                    onClick={() => setActive({ row, type })}
                    className="hover:outline-foreground h-7 rounded-sm hover:outline-2"
                  >
                    {numberFormat.format(count)}
                  </td>
                ))}
                <td className="text-muted-foreground text-xs">
                  {numberFormat.format(total)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
