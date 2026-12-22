"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  AGENT_IDS,
  OFFICE_AGENTS,
  OFFICE_SCENARIOS,
  STATUS_COLOR,
  ZONES,
  type AgentId,
} from "./office-scenarios";

function AgentMarker({ id, ringColor, pulse }: { id: AgentId; ringColor: string; pulse: boolean }) {
  const meta = OFFICE_AGENTS[id];
  return (
    <>
      {pulse && <circle r="15" fill="none" stroke="#14B8A6" strokeWidth="1.8" className="cy-pulse" />}
      {id === "pm" ? (
        <>
          <circle r="13" fill="#E5B769" stroke={ringColor} strokeWidth="2.2" />
          <circle cx="-4" cy="-1" r="2.6" stroke="#083839" strokeWidth="1.2" />
          <circle cx="4" cy="-1" r="2.6" stroke="#083839" strokeWidth="1.2" />
          <ellipse cx="0" cy="3.5" rx="2" ry="1.3" fill="#083839" />
        </>
      ) : (
        <>
          <polygon
            points="0,-13.5 11.7,-6.7 11.7,6.7 0,13.5 -11.7,6.7 -11.7,-6.7"
            fill={meta.color}
            stroke={ringColor}
            strokeWidth="2"
          />
          <text
            y="3.2"
            textAnchor="middle"
            fontFamily="var(--font-mono)"
            fontSize="7.2"
            fontWeight="700"
            fill="#FFFFFF"
          >
            {meta.label}
          </text>
        </>
      )}
    </>
  );
}

export default function OfficePreview() {
  const [step, setStep] = useState(0);
  const [autoPlay, setAutoPlay] = useState(false);
  const [infoLog, setInfoLog] = useState<string | null>(null);

  const scenario = OFFICE_SCENARIOS[step];
  const log = infoLog ?? scenario.log;

  function nextStep() {
    setInfoLog(null);
    setStep((s) => (s + 1) % OFFICE_SCENARIOS.length);
  }

  useEffect(() => {
    if (!autoPlay) return;
    const timer = setInterval(() => {
      setInfoLog(null);
      setStep((s) => (s + 1) % OFFICE_SCENARIOS.length);
    }, 2600);
    return () => clearInterval(timer);
  }, [autoPlay]);

  return (
    <section className="cy-card flex flex-col overflow-hidden rounded-2xl lg:col-span-2">
      <div className="border-border flex flex-wrap items-center justify-between gap-2 border-b px-5 py-3.5">
        <div className="flex items-center gap-2.5">
          <span className="border-border bg-mint-badge text-mint-ink rounded border px-2 py-0.5 font-mono text-xs font-semibold">
            /office
          </span>
          <span className="text-muted-foreground font-mono text-[11px] font-semibold tracking-wider">
            MULTI-AGENT VIRTUAL OFFICE
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={nextStep}
            className="bg-primary hover:bg-primary-hover rounded-lg px-3 py-1.5 text-xs font-semibold text-white transition-colors"
          >
            시나리오 전환
          </button>
          <button
            type="button"
            onClick={() => setAutoPlay((v) => !v)}
            aria-pressed={autoPlay}
            className={`bg-surface-subtle hover:border-border-hover rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
              autoPlay ? "border-primary text-mint-ink" : "border-border text-muted-foreground"
            }`}
          >
            {autoPlay ? "일시정지" : "자동 재생"}
          </button>
        </div>
      </div>

      <div className="bg-card p-4">
        <svg
          viewBox="0 0 640 246"
          className="h-auto w-full rounded-xl border select-none"
          style={{ backgroundColor: "var(--office-bg)", borderColor: "var(--office-line)" }}
          role="img"
          aria-label="Cyannium Office 2D 탑다운 미니맵"
        >
          {ZONES.map((zone) => (
            <g key={zone.name} className="cursor-pointer" onClick={() => setInfoLog(zone.info)}>
              <rect
                {...zone.rect}
                rx="10"
                fill={zone.fill}
                stroke="var(--office-line)"
                strokeWidth="1.2"
              />
              <text
                x={zone.rect.x + 12}
                y={zone.rect.y + 20}
                fontFamily="var(--font-mono)"
                fontSize="10.5"
                fontWeight="600"
                fill="var(--muted-foreground)"
              >
                {zone.name}
              </text>
              {zone.furniture.map((f, i) => (
                <rect
                  key={i}
                  {...f}
                  fill="var(--office-furniture)"
                  stroke="var(--office-line)"
                  strokeWidth="1"
                />
              ))}
            </g>
          ))}

          <g>
            {scenario.links.map((link) => {
              const a = scenario.pos[link.from];
              const b = scenario.pos[link.to];
              return (
                <line
                  key={`${link.from}-${link.to}`}
                  x1={a.x}
                  y1={a.y}
                  x2={b.x}
                  y2={b.y}
                  stroke={link.color}
                  strokeWidth="2"
                  strokeDasharray="5 5"
                  opacity="0.9"
                  className="cy-dash"
                />
              );
            })}
          </g>

          <g>
            {AGENT_IDS.map((id) => {
              const p = scenario.pos[id];
              return (
                <g
                  key={id}
                  className="cy-agent"
                  style={{ transform: `translate(${p.x}px, ${p.y}px)` }}
                  onClick={() =>
                    setInfoLog(`[INFO] ${OFFICE_AGENTS[id].label} · ${OFFICE_AGENTS[id].role}`)
                  }
                >
                  <AgentMarker id={id} ringColor={STATUS_COLOR[p.st]} pulse={p.st === "working"} />
                </g>
              );
            })}
          </g>
        </svg>
      </div>

      <div className="border-border bg-surface-subtle flex flex-wrap items-center justify-between gap-2 border-t px-5 py-2.5">
        <span className="font-mono text-[11.5px]" aria-live="polite">
          {log}
        </span>
        <Link
          href="/admin"
          className="text-mint-ink font-mono text-[11px] font-semibold hover:underline"
        >
          관리자 오피스 보기 →
        </Link>
      </div>
    </section>
  );
}
