"use client";

import { useState } from "react";
import { CORRELATION_STOPS, heatStyle } from "./heat-color";
import HeatLegend from "./heat-legend";
import { CRIME_COUNTS, CRIME_TYPES } from "./seoul-crime-types-data";
import { DISTRICTS } from "./seoul-map-data";

const VARIABLES = [
  ...CRIME_TYPES.map((label, index) => ({
    label: label as string,
    values: DISTRICTS.map(({ name }) => CRIME_COUNTS[name][index]),
  })),
  { label: "검거", values: DISTRICTS.map((item) => item.arrestCount) },
  { label: "CCTV", values: DISTRICTS.map((item) => item.cctvCount) },
  { label: "인구", values: DISTRICTS.map((item) => item.population) },
];

/** 피어슨 상관계수 */
function correlate(a: number[], b: number[]) {
  const mean = (values: number[]) =>
    values.reduce((sum, value) => sum + value, 0) / values.length;
  const meanA = mean(a);
  const meanB = mean(b);
  let product = 0;
  let squareA = 0;
  let squareB = 0;
  a.forEach((value, index) => {
    const x = value - meanA;
    const y = b[index] - meanB;
    product += x * y;
    squareA += x * x;
    squareB += y * y;
  });
  return product / Math.sqrt(squareA * squareB);
}

const MATRIX = VARIABLES.map((row) =>
  VARIABLES.map((column) => correlate(row.values, column.values))
);

function describe(value: number) {
  const size = Math.abs(value);
  if (size < 0.2) return "거의 관계가 없습니다.";
  const strength = size >= 0.7 ? "강한" : size >= 0.4 ? "중간 정도의" : "약한";
  return value > 0
    ? `한쪽이 많은 구일수록 다른 쪽도 많은 ${strength} 관계입니다.`
    : `한쪽이 많은 구일수록 다른 쪽은 적은 ${strength} 관계입니다.`;
}

export default function CrimeCorrelation() {
  const [active, setActive] = useState<[number, number] | null>(null);

  return (
    <section aria-labelledby="crime-correlation-title">
      <h2 id="crime-correlation-title" className="text-lg font-bold">
        범죄 유형·검거·CCTV·인구의 상관관계
      </h2>
      <p className="text-muted-foreground mt-1 text-sm leading-relaxed break-keep">
        25개 구에서 두 항목이 함께 늘고 주는 정도입니다. 1에 가까울수록 함께
        늘고, 0이면 관계가 거의 없고, -1에 가까울수록 반대로 움직입니다.
      </p>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
        <p className="min-h-5 text-sm break-keep">
          {active ? (
            <>
              <strong>
                {VARIABLES[active[0]].label} × {VARIABLES[active[1]].label}{" "}
                {MATRIX[active[0]][active[1]].toFixed(2)}
              </strong>{" "}
              {active[0] === active[1]
                ? "같은 항목끼리는 항상 1입니다."
                : describe(MATRIX[active[0]][active[1]])}
            </>
          ) : (
            <span className="text-muted-foreground">
              칸에 마우스를 올리거나 누르면 설명이 나옵니다.
            </span>
          )}
        </p>
        <HeatLegend stops={CORRELATION_STOPS} low="-1" high="+1" />
      </div>

      <div className="mt-3 overflow-x-auto">
        <table
          className="w-full min-w-160 table-fixed border-separate border-spacing-0.5 text-center text-sm tabular-nums"
          onPointerLeave={() => setActive(null)}
        >
          <caption className="sr-only">항목별 피어슨 상관계수</caption>
          <thead>
            <tr>
              <td className="w-24" />
              {VARIABLES.map(({ label }) => (
                <th
                  key={label}
                  scope="col"
                  className="px-1 pb-2 align-bottom text-xs font-medium break-keep"
                >
                  {label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {VARIABLES.map(({ label }, row) => (
              <tr key={label}>
                <th
                  scope="row"
                  className="bg-background sticky left-0 pr-2 text-right text-xs font-medium break-keep"
                >
                  {label}
                </th>
                {MATRIX[row].map((value, column) => (
                  <td
                    key={VARIABLES[column].label}
                    style={heatStyle((value + 1) / 2, CORRELATION_STOPS)}
                    onPointerEnter={() => setActive([row, column])}
                    onClick={() => setActive([row, column])}
                    className="hover:outline-foreground h-12 rounded-sm hover:outline-2"
                  >
                    {value.toFixed(2)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="text-muted-foreground mt-3 text-xs leading-relaxed break-keep">
        범죄와 검거는 2021년, CCTV와 인구는 2025년 자료입니다. 건수로 비교하므로
        인구가 많은 구에서 여러 항목이 함께 커질 수 있고, 상관관계가 원인을
        뜻하지는 않습니다. 살인과 강도는 구마다 25건 이하로 적어 우연의 영향이
        큽니다.
      </p>
    </section>
  );
}
