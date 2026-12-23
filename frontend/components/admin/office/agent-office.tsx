"use client";

import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { AGENTS, profilesFor } from "./agents";
import ControlBar from "./control-bar";
import OfficeCanvas from "./office-canvas";
import styles from "./office.module.css";
import { SCENARIOS } from "./scenarios";
import StatusPanel from "./status-panel";
import type { Selection } from "./types";
import { useOffice } from "./use-office";

export default function AgentOffice() {
  const office = useOffice();
  const { state, actions } = office;
  const [selection, setSelection] = useState<Selection>({
    kind: "agent",
    agentId: AGENTS[0].id,
  });
  const [openId, setOpenId] = useState<string | null>(null);
  const profiles = profilesFor(state.agents);
  const simulating = state.mode === "simulation";
  const scenario = SCENARIOS[state.step];

  return (
    <div className={`${styles.office} space-y-4`}>
      <ControlBar office={office} />
      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-4 xl:grid-cols-[minmax(0,1fr)_360px]">
        <Card>
          <CardContent className="space-y-3">
            {simulating && (
              <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3 lg:grid-cols-6">
                {SCENARIOS.map(({ title }, index) => (
                  <button
                    key={title}
                    type="button"
                    aria-pressed={state.step === index}
                    onClick={() => actions.goTo(index)}
                    className="border-border text-muted-foreground hover:text-foreground aria-pressed:border-ring aria-pressed:bg-accent aria-pressed:text-foreground focus-visible:ring-ring cursor-pointer rounded-lg border px-2 py-1.5 text-xs font-semibold outline-none focus-visible:ring-2"
                  >
                    {title}
                  </button>
                ))}
              </div>
            )}
            <p className="text-muted-foreground text-sm break-keep">
              {simulating
                ? scenario.description
                : "서버가 SSE로 보낸 에이전트 상태를 실시간으로 보여 줍니다."}
            </p>
            <OfficeCanvas
              profiles={profiles}
              office={office}
              title={simulating ? scenario.title : "SSE 실시간"}
              selection={selection}
              onSelect={setSelection}
              openId={openId}
              onOpen={setOpenId}
            />
            <p className="text-muted-foreground text-xs">
              에이전트나 구역을 누르면 상태 패널에 자세한 내용이 나옵니다. PM, Mail, Communicator, Game은 말풍선이 커지며 창이 열립니다.
            </p>
          </CardContent>
        </Card>
        <StatusPanel
          profiles={profiles}
          office={office}
          selection={selection}
          onSelect={setSelection}
        />
      </div>
    </div>
  );
}
