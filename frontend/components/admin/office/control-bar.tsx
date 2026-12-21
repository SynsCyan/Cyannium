import { Moon, Pause, Play, RotateCcw, SkipForward, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useThemeStore } from "@/stores/theme-store";
import styles from "./office.module.css";
import { STATUSES, STATUS_INFO, type Connection, type OfficeMode } from "./types";
import { STEP_MS, type Office } from "./use-office";

const MODES: { value: OfficeMode; label: string }[] = [
  { value: "simulation", label: "시뮬레이션" },
  { value: "sse", label: "SSE 연동" },
];

const CONNECTION_COLORS: Record<Connection["status"], string> = {
  closed: STATUS_INFO.idle.color,
  connecting: STATUS_INFO.reviewing.color,
  retrying: STATUS_INFO.reviewing.color,
  open: STATUS_INFO.done.color,
  failed: STATUS_INFO.error.color,
};

export default function ControlBar({ office }: { office: Office }) {
  const { state, actions } = office;
  const { mode, playing, speed, step, connection } = state;
  const theme = useThemeStore((store) => store.theme);
  const toggleTheme = useThemeStore((store) => store.toggleTheme);
  const simulating = mode === "simulation";
  const themeLabel = theme === "dark" ? "라이트 모드로 전환" : "다크 모드로 전환";
  const agents = Object.values(state.agents);

  return (
    <div className="bg-card ring-foreground/10 relative overflow-hidden rounded-xl px-4 py-3 ring-1">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="text-base font-bold tracking-tight">Cyannium Office</h2>
          <div role="group" aria-label="데이터 모드" className="bg-muted flex gap-1 rounded-lg p-1">
            {MODES.map(({ value, label }) => (
              <button
                key={value}
                type="button"
                aria-pressed={mode === value}
                onClick={() => actions.setMode(value)}
                className="text-muted-foreground aria-pressed:bg-card aria-pressed:text-foreground focus-visible:ring-ring cursor-pointer rounded-md px-2.5 py-1 text-xs font-semibold outline-none focus-visible:ring-2 aria-pressed:shadow-xs"
              >
                {label}
              </button>
            ))}
          </div>
          {!simulating && (
            <p role="status" className="flex items-center gap-1.5 text-xs font-medium">
              <span
                className="size-2 rounded-full"
                style={{ background: CONNECTION_COLORS[connection.status] }}
              />
              {connection.message || "SSE 연결 준비 중"}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button onClick={actions.next} disabled={!simulating}>
            <SkipForward aria-hidden="true" />
            다음 단계
          </Button>
          <Button variant="outline" onClick={actions.togglePlaying} disabled={!simulating}>
            {playing ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}
            {playing ? "일시정지" : "자동 재생"}
          </Button>
          <Button
            variant="outline"
            onClick={actions.toggleSpeed}
            disabled={!simulating}
            aria-label={`재생 속도 ${speed}배`}
          >
            {speed}x
          </Button>
          <Button variant="outline" onClick={actions.reset}>
            <RotateCcw aria-hidden="true" />
            초기화
          </Button>
          <Button
            variant="outline"
            size="icon"
            onClick={toggleTheme}
            aria-label={themeLabel}
            title={themeLabel}
          >
            {theme === "dark" ? <Sun aria-hidden="true" /> : <Moon aria-hidden="true" />}
          </Button>
        </div>
      </div>

      <ul className="text-muted-foreground mt-2.5 flex flex-wrap gap-x-4 gap-y-1 text-xs">
        {STATUSES.map((status) => (
          <li key={status} className="flex items-center gap-1.5">
            <span
              className="size-2 rounded-full"
              style={{ background: STATUS_INFO[status].color }}
            />
            {STATUS_INFO[status].label}
            <strong className="text-foreground tabular-nums">
              {agents.filter((agent) => agent.status === status).length}
            </strong>
          </li>
        ))}
      </ul>

      {playing && (
        <div
          key={`${step}-${speed}`}
          className={`${styles.progress} absolute inset-x-0 bottom-0 h-0.5 bg-[#14B8A6]`}
          style={{ animationDuration: `${STEP_MS / speed}ms` }}
        />
      )}
    </div>
  );
}
