"use client";

import { useState } from "react";
import SeoulTabs from "./seoul-tabs";
import SimulationSettings, { type AllocationResult } from "./simulation-settings";

// 시뮬레이션 설정에서 받은 배분 결과를 지도와 함께 쓴다.
export default function SeoulDashboard() {
  const [result, setResult] = useState<AllocationResult | null>(null);

  return (
    <>
      <SimulationSettings result={result} onResultChange={setResult} />
      <SeoulTabs result={result} />
    </>
  );
}
