"use client";

import { useEffect, useMemo, useReducer } from "react";
import { STARTS_WITH_SSE, subscribeAgents } from "./agent-stream";
import { createOffice, officeReducer, presetFor } from "./simulator";
import type { AgentState, AgentStatus, OfficeMode } from "./types";

export const STEP_MS = 3000;

const now = () => new Date().toISOString();

// 화면은 시뮬레이션인지 SSE인지 몰라도 되도록 같은 상태와 동작을 돌려준다.
export function useOffice() {
  const [state, dispatch] = useReducer(
    officeReducer,
    STARTS_WITH_SSE ? "sse" : "simulation",
    createOffice
  );
  const { mode, playing, speed, step } = state;

  useEffect(() => {
    if (!playing) return;
    const timer = setTimeout(
      () => dispatch({ type: "next", at: now() }),
      STEP_MS / speed
    );
    return () => clearTimeout(timer);
  }, [playing, speed, step]);

  useEffect(() => {
    if (mode !== "sse") return;
    return subscribeAgents({
      onPayload: (payload) => dispatch({ type: "received", payload, at: now() }),
      onConnection: (connection) =>
        dispatch({ type: "connection", connection, at: now() }),
    });
  }, [mode]);

  const actions = useMemo(
    () => ({
      goTo: (target: number) => dispatch({ type: "step", step: target, at: now() }),
      next: () => dispatch({ type: "next", at: now() }),
      reset: () => dispatch({ type: "reset", at: now() }),
      togglePlaying: () => dispatch({ type: "toggle-playing" }),
      toggleSpeed: () => dispatch({ type: "toggle-speed" }),
      setMode: (next: OfficeMode) => dispatch({ type: "mode", mode: next, at: now() }),
      setStatus: (agentId: string, status: AgentStatus) =>
        dispatch({ type: "edit", agentId, patch: presetFor(status), at: now() }),
      edit: (agentId: string, patch: Partial<AgentState>) =>
        dispatch({ type: "edit", agentId, patch, at: now() }),
      order: (order: string) => dispatch({ type: "order", order, at: now() }),
    }),
    []
  );

  return { state, actions };
}

export type Office = ReturnType<typeof useOffice>;
