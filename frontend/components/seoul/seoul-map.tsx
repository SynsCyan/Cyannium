"use client";

import { useState } from "react";
import { Progress } from "@/components/ui/progress";
import { HEAT_STOPS, heatStyle } from "./heat-color";
import HeatLegend from "./heat-legend";
import { BORDER_PATH, MAP_VIEW, RIVER_PATH } from "./seoul-base-map-data";
import {
  DISTRICTS,
  POLICE_STATIONS,
  type Coordinate,
  type District,
  type PoliceStation,
} from "./seoul-map-data";
import type { AllocationResult } from "./simulation-settings";

// 첫 번째 항목이 화면을 열었을 때 보이는 항목이다.
const LAYERS = [
  { key: "crimeCount", label: "5대 범죄 발생", year: 2021, unit: "건" },
  { key: "arrestCount", label: "5대 범죄 검거", year: 2021, unit: "건" },
  { key: "cctvCount", label: "CCTV", year: 2025, unit: "대" },
  { key: "population", label: "인구", year: 2025, unit: "명" },
] as const;

type Layer = (typeof LAYERS)[number];

/** 오른쪽 칸에 보여 줄 지표. 지도에서 고른 항목과 같은 지표는 강조한다. */
const METRICS: {
  key: string;
  label: string;
  unit: string;
  digits: number;
  value: (district: District) => number;
}[] = [
  { key: "crimeCount", label: "범죄 건수 (2021)", unit: "건", digits: 0, value: (d) => d.crimeCount },
  { key: "crimeRate", label: "인구 1만 명당 범죄", unit: "건", digits: 1, value: (d) => (d.crimeCount / d.population) * 10000 },
  { key: "arrestCount", label: "검거 건수 (2021)", unit: "건", digits: 0, value: (d) => d.arrestCount },
  { key: "cctvCount", label: "CCTV 수 (2025)", unit: "대", digits: 0, value: (d) => d.cctvCount },
  { key: "population", label: "인구 (2025)", unit: "명", digits: 0, value: (d) => d.population },
];

// 1위 구는 단독 등급이고, 나머지 24개 구는 순위에 따라 5개 등급으로 나눈다.
// map_service.py의 등급·색상과 같다.
const GRADES = [
  { first: 1, last: 1, color: "#a80000" },
  { first: 2, last: 6, color: "#dc3229" },
  { first: 7, last: 11, color: "#e96a60" },
  { first: 12, last: 15, color: "#f09a91" },
  { first: 16, last: 20, color: "#f2c4be" },
  { first: 21, last: 25, color: "#ebe3e2" },
];

function project([longitude, latitude]: Coordinate) {
  const { west, east, south, north, width, height } = MAP_VIEW;
  // 서버와 브라우저의 계산 결과가 같도록 소수 첫째 자리까지만 쓴다.
  return {
    x: (((longitude - west) / (east - west)) * width).toFixed(1),
    y: (((north - latitude) / (north - south)) * height).toFixed(1),
  };
}

const SHAPES = new Map(
  DISTRICTS.map((district) => [
    district.name,
    district.boundary
      .map((point) => {
        const { x, y } = project(point);
        return `${x},${y}`;
      })
      .join(" "),
  ])
);

/** 배분 대수를 적을 자리. 구 모양의 무게중심이다. */
const LABEL_POSITIONS = new Map(
  DISTRICTS.map(({ name, boundary }) => {
    const [originX, originY] = boundary[0];
    let area = 0;
    let sumX = 0;
    let sumY = 0;
    for (let i = 0; i < boundary.length - 1; i++) {
      const x1 = boundary[i][0] - originX;
      const y1 = boundary[i][1] - originY;
      const x2 = boundary[i + 1][0] - originX;
      const y2 = boundary[i + 1][1] - originY;
      const cross = x1 * y2 - x2 * y1;
      area += cross;
      sumX += (x1 + x2) * cross;
      sumY += (y1 + y2) * cross;
    }
    return [
      name,
      project([originX + sumX / (3 * area), originY + sumY / (3 * area)]),
    ];
  })
);

const numberFormat = new Intl.NumberFormat("ko-KR");

export default function SeoulMap({
  result,
}: {
  result: AllocationResult | null;
}) {
  const [layer, setLayer] = useState<Layer>(LAYERS[0]);
  // 배분 결과가 오면 바로 보여 주고, 다른 항목을 고르면 그 결과는 접어 둔다.
  const [dismissed, setDismissed] = useState<AllocationResult | null>(null);
  const allocation = result !== null && result !== dismissed ? result : null;
  const [showStations, setShowStations] = useState(true);
  const [selected, setSelected] = useState<District>(
    () => DISTRICTS.find((district) => district.name === "강남구") ?? DISTRICTS[0]
  );
  const [station, setStation] = useState<PoliceStation | null>(null);

  const ranked = [...DISTRICTS].sort((a, b) => b[layer.key] - a[layer.key]);
  const allocated = result ? Object.values(result.allocations) : [];
  const highestAllocated = Math.max(...allocated, 1);
  const allocationStyle = (count: number) =>
    heatStyle(count / highestAllocated, HEAT_STOPS);
  const colors = new Map(
    GRADES.flatMap(({ first, last, color }) =>
      ranked
        .slice(first - 1, last)
        .map((district) => [district.name, color] as const)
    )
  );

  const stats = [
    { label: "분석 대상", value: `${DISTRICTS.length}개 구` },
    allocation
      ? {
          label: `${allocation.year}년 신규 배분`,
          value: `${numberFormat.format(allocated.reduce((sum, count) => sum + count, 0))}대`,
        }
      : { label: `${layer.label} 1위`, value: ranked[0].name },
    { label: "경찰서", value: `${POLICE_STATIONS.length}곳` },
  ];

  return (
    <section aria-labelledby="seoul-map-title">
      <h2 id="seoul-map-title" className="text-lg font-bold">
        서울시 자치구별 범죄·CCTV·인구 지도
      </h2>

      <dl className="mt-3 grid grid-cols-3 gap-2">
        {stats.map(({ label, value }) => (
          <div key={label} className="bg-muted rounded-lg px-4 py-3">
            <dt className="text-muted-foreground text-xs">{label}</dt>
            <dd className="mt-1 text-lg font-bold">{value}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
        <fieldset className="flex flex-wrap gap-x-5 gap-y-2">
          <legend className="sr-only">지도에 표시할 항목</legend>
          {result && (
            <label className="flex items-center gap-1.5 font-semibold">
              <input
                type="radio"
                name="seoul-map-layer"
                checked={allocation !== null}
                onChange={() => setDismissed(null)}
                className="size-4 accent-red-700"
              />
              배분 결과
            </label>
          )}
          {LAYERS.map((item) => (
            <label key={item.key} className="flex items-center gap-1.5">
              <input
                type="radio"
                name="seoul-map-layer"
                checked={!allocation && layer.key === item.key}
                onChange={() => {
                  setLayer(item);
                  setDismissed(result);
                }}
                className="size-4 accent-red-700"
              />
              {item.label}
            </label>
          ))}
        </fieldset>
        {/* 배분 대수를 가리지 않도록 배분 결과에서는 경찰서를 숨긴다. */}
        <label
          className={`flex items-center gap-1.5 md:ml-auto ${allocation ? "invisible" : ""}`}
        >
          <input
            type="checkbox"
            checked={showStations}
            onChange={(event) => {
              setShowStations(event.target.checked);
              setStation(null);
            }}
            className="size-4 accent-blue-700"
          />
          경찰서 표시
        </label>
      </div>

      <div className="mt-3 grid items-start gap-5 md:grid-cols-[minmax(0,1fr)_16rem]">
        <div>
          <div className="relative">
            <svg
              viewBox={`0 0 ${MAP_VIEW.width} ${MAP_VIEW.height}`}
              role="group"
              aria-label={`서울시 자치구별 ${allocation ? "CCTV 신규 배분" : layer.label} 지도`}
              className="border-border h-auto w-full rounded-xl border bg-white"
            >
              <path d={RIVER_PATH} fill="#b9dcf5" />
              <path d={BORDER_PATH} fill="none" stroke="#d4d4d4" />

              {DISTRICTS.map((district) => {
                const select = () => {
                  setSelected(district);
                  setStation(null);
                };
                return (
                  <polygon
                    key={district.name}
                    points={SHAPES.get(district.name)}
                    fill={
                      allocation
                        ? allocationStyle(allocation.allocations[district.name])
                            .backgroundColor
                        : colors.get(district.name)
                    }
                    stroke="#d9a09a"
                    role="button"
                    tabIndex={0}
                    aria-pressed={selected === district}
                    aria-label={
                      allocation
                        ? `${district.name} 신규 ${allocation.allocations[district.name]}대`
                        : `${district.name} ${numberFormat.format(district[layer.key])}${layer.unit}`
                    }
                    onClick={select}
                    onKeyDown={(event) => {
                      if (event.key !== "Enter" && event.key !== " ") return;
                      event.preventDefault();
                      select();
                    }}
                    className="cursor-pointer outline-none hover:brightness-95 focus-visible:stroke-blue-700 focus-visible:stroke-3"
                  />
                );
              })}

              {/* 이웃한 구에 가려지지 않도록 고른 구의 테두리를 맨 위에 그린다. */}
              <polygon
                points={SHAPES.get(selected.name)}
                fill="none"
                stroke="#333333"
                strokeWidth={3}
                strokeLinejoin="round"
                pointerEvents="none"
              />

              {allocation &&
                DISTRICTS.map(({ name }) => {
                  const count = allocation.allocations[name];
                  return (
                    <text
                      key={name}
                      {...LABEL_POSITIONS.get(name)}
                      fill={allocationStyle(count).color}
                      textAnchor="middle"
                      dominantBaseline="central"
                      pointerEvents="none"
                      aria-hidden="true"
                      className="text-[22px] font-bold tabular-nums"
                    >
                      {count}
                    </text>
                  );
                })}

              {!allocation &&
                showStations &&
                POLICE_STATIONS.map((item) => {
                  const { x, y } = project(item.position);
                  const select = () => setStation(item);
                  return (
                    <circle
                      key={item.name}
                      cx={x}
                      cy={y}
                      r={station === item ? 9 : 7}
                      fill="#1d4ed8"
                      stroke="#ffffff"
                      strokeWidth={2}
                      role="button"
                      tabIndex={0}
                      aria-pressed={station === item}
                      aria-label={item.name}
                      onClick={select}
                      onKeyDown={(event) => {
                        if (event.key !== "Enter" && event.key !== " ") return;
                        event.preventDefault();
                        select();
                      }}
                      className="cursor-pointer outline-none focus-visible:stroke-black"
                    >
                      <title>{item.name}</title>
                    </circle>
                  );
                })}
            </svg>

          </div>

          <p className="text-muted-foreground mt-1.5 text-right text-xs">
            배경 지도:{" "}
            <a href="https://openfreemap.org" className="underline">
              OpenFreeMap
            </a>{" "}
            <a href="https://www.openmaptiles.org/" className="underline">
              © OpenMapTiles
            </a>{" "}
            <a
              href="https://www.openstreetmap.org/copyright"
              className="underline"
            >
              © OpenStreetMap
            </a>
          </p>

          {allocation ? (
            <div className="mt-3 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 text-xs">
              <span>지도의 숫자는 구마다 새로 설치할 CCTV 대수입니다.</span>
              <HeatLegend
                stops={HEAT_STOPS}
                low="0대"
                high={`${highestAllocated}대`}
              />
            </div>
          ) : (
            <ul
              aria-label="색상별 순위"
              className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs tabular-nums sm:grid-cols-3"
            >
              {GRADES.map(({ first, last, color }) => {
                const highest = ranked[first - 1];
                const lowest = ranked[last - 1];
                return (
                  <li key={first} className="flex items-center gap-2">
                    <span
                      className="h-4 w-6 shrink-0"
                      style={{ backgroundColor: color }}
                      aria-hidden="true"
                    />
                    {first === last
                      ? `${first}위 ${highest.name} (${numberFormat.format(highest[layer.key])})`
                      : `${first}~${last}위 (${numberFormat.format(lowest[layer.key])}~${numberFormat.format(highest[layer.key])})`}
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div
          aria-live="polite"
          className="border-border bg-card rounded-xl border p-4 text-sm break-keep"
        >
          <h3 className="font-semibold">{selected.name}</h3>
          <dl className="mt-4 space-y-4">
            {result && (
              <div>
                <div className="flex items-baseline justify-between gap-2">
                  <dt className={allocation ? "font-semibold" : ""}>
                    신규 배분 ({result.year})
                  </dt>
                  <dd className="font-medium tabular-nums">
                    {result.allocations[selected.name]}대
                  </dd>
                </div>
                <Progress
                  value={
                    (result.allocations[selected.name] / highestAllocated) * 100
                  }
                  aria-hidden="true"
                  className={`bg-foreground/10 mt-2 h-2 ${
                    allocation
                      ? "*:data-[slot=progress-indicator]:bg-[#dc3229]"
                      : "*:data-[slot=progress-indicator]:bg-slate-500"
                  }`}
                />
              </div>
            )}
            {METRICS.map(({ key, label, unit, digits, value }) => {
              const highest = Math.max(...DISTRICTS.map(value));
              const active = !allocation && key === layer.key;
              return (
                <div key={key}>
                  <div className="flex items-baseline justify-between gap-2">
                    <dt className={active ? "font-semibold" : ""}>{label}</dt>
                    <dd className="font-medium tabular-nums">
                      {value(selected).toLocaleString("ko-KR", {
                        minimumFractionDigits: digits,
                        maximumFractionDigits: digits,
                      })}
                      {unit}
                    </dd>
                  </div>
                  <Progress
                    value={(value(selected) / highest) * 100}
                    aria-hidden="true"
                    className={`bg-foreground/10 mt-2 h-2 ${
                      active
                        ? "*:data-[slot=progress-indicator]:bg-[#dc3229]"
                        : "*:data-[slot=progress-indicator]:bg-slate-500"
                    }`}
                  />
                </div>
              );
            })}
          </dl>
          <p className="text-muted-foreground mt-4 text-xs leading-relaxed">
            막대 길이는 25개 구 중 최댓값 대비 비율입니다.
          </p>

          {station && !allocation && (
            <div className="border-border mt-4 border-t pt-4">
              <h4 className="font-semibold">{station.name}</h4>
              <p className="text-muted-foreground mt-1 text-xs">
                {station.address}
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
