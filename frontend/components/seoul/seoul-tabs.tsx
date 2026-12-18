"use client";

import { Tabs } from "radix-ui";
import CrimeCorrelation from "./crime-correlation";
import CrimeTypeHeatmap from "./crime-type-heatmap";
import SeoulMap from "./seoul-map";
import type { AllocationResult } from "./simulation-settings";

const TABS = [
  { value: "map", label: "자치구 지도" },
  { value: "correlation", label: "범죄 상관관계" },
  { value: "heatmap", label: "유형별 히트맵" },
];

export default function SeoulTabs({
  result,
}: {
  result: AllocationResult | null;
}) {
  return (
    <Tabs.Root defaultValue="map">
      <Tabs.List
        aria-label="분석 화면"
        className="bg-muted grid grid-cols-3 gap-1 rounded-xl p-1"
      >
        {TABS.map(({ value, label }) => (
          <Tabs.Trigger
            key={value}
            value={value}
            className="text-muted-foreground data-[state=active]:bg-background data-[state=active]:text-foreground focus-visible:ring-ring rounded-lg px-2 py-2 text-sm font-medium break-keep outline-none focus-visible:ring-2 data-[state=active]:shadow-xs"
          >
            {label}
          </Tabs.Trigger>
        ))}
      </Tabs.List>

      {/* 다른 탭에 다녀와도 고른 항목과 구가 남도록 지도는 숨기기만 한다. */}
      <Tabs.Content
        value="map"
        forceMount
        className="mt-6 data-[state=inactive]:hidden"
      >
        <SeoulMap result={result} />
      </Tabs.Content>
      <Tabs.Content value="correlation" className="mt-6">
        <CrimeCorrelation />
      </Tabs.Content>
      <Tabs.Content value="heatmap" className="mt-6">
        <CrimeTypeHeatmap />
      </Tabs.Content>
    </Tabs.Root>
  );
}
