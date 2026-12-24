import { authFetch } from "@/lib/auth-fetch";
import type { Connection } from "./types";

// 환경변수가 없으면 이 프로젝트 백엔드의 오케스트레이터 스트림을 쓴다.
const DEFAULT_STREAM = "/admin/office/stream";
const STREAM_URL = process.env.NEXT_PUBLIC_AGENT_SSE_URL?.trim() ?? "";

// 주소를 지정해 두면 처음부터 SSE 연동으로 시작한다.
export const STARTS_WITH_SSE = STREAM_URL !== "";

const ORDER_PATH = "/admin/orchestrator/orders";
// 서버가 연결을 정상으로 끝냈을 때 다시 연결하기까지 기다리는 시간
const RENEW_MS = 1000;
const MAX_RETRY_MS = 15_000;

type Handlers = {
  onPayload: (payload: unknown) => void;
  onConnection: (connection: Connection) => void;
};

// EventSource는 로그인 토큰을 보낼 수 없어 fetch로 받는다.
function openStream(signal: AbortSignal): Promise<Response> {
  const init = { signal, headers: { Accept: "text/event-stream" } };
  // 다른 서버의 전체 주소에는 로그인 토큰을 보내지 않는다.
  if (/^https?:\/\//.test(STREAM_URL)) return fetch(STREAM_URL, init);
  return authFetch(STREAM_URL || DEFAULT_STREAM, init);
}

async function readEvents(
  body: ReadableStream<Uint8Array>,
  onData: (data: string) => void
): Promise<void> {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  while (true) {
    const { done, value } = await reader.read();
    if (done) return;
    buffer += decoder.decode(value, { stream: true });
    // 이벤트는 빈 줄로 나뉜다. 마지막 조각은 아직 덜 온 것일 수 있어 남겨 둔다.
    const events = buffer.split(/\r?\n\r?\n/);
    buffer = events.pop() ?? "";
    for (const event of events) {
      const data = event
        .split(/\r?\n/)
        .filter((line) => line.startsWith("data:"))
        .map((line) => line.slice(5).replace(/^ /, ""))
        .join("\n");
      if (data) onData(data);
    }
  }
}

function parseJson(data: string): unknown {
  try {
    return JSON.parse(data);
  } catch {
    return data;
  }
}

function failureMessage(status: number): string {
  if (status === 401) return "로그인이 필요합니다.";
  if (status === 403) return "관리자만 SSE를 받을 수 있습니다.";
  return `SSE 주소를 열 수 없습니다. (${status})`;
}

// PM에게 지시를 보내고, 배정이 끝난 전체 상태를 받는다. 실패하면 화면에 보여 줄 문구로 Error를 던진다.
export async function sendOrder(order: string): Promise<unknown[]> {
  let response: Response;
  try {
    response = await authFetch(ORDER_PATH, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ order }),
    });
  } catch {
    throw new Error("백엔드 서버에 연결할 수 없습니다.");
  }
  const body: unknown = await response.json().catch(() => null);
  if (response.ok && Array.isArray(body)) return body;
  const detail = (body as { detail?: unknown } | null)?.detail;
  throw new Error(typeof detail === "string" ? detail : "지시를 보내지 못했습니다.");
}

// 구독을 시작하고, 끝낼 때 부를 함수를 돌려준다.
export function subscribeAgents({ onPayload, onConnection }: Handlers): () => void {
  const controller = new AbortController();
  const { signal } = controller;

  async function run() {
    let failures = 0;
    // 서버는 연결을 주기적으로 끝낸다. 그때는 화면에 알리지 않고 조용히 다시 연결한다.
    let renewing = false;
    while (!signal.aborted) {
      if (!renewing) onConnection({ status: "connecting", message: "SSE 연결 중" });
      renewing = false;
      try {
        const response = await openStream(signal);
        if (response.status >= 400 && response.status < 500) {
          // 권한이나 주소 문제는 다시 시도해도 같으므로 멈춘다.
          onConnection({ status: "failed", message: failureMessage(response.status) });
          return;
        }
        if (response.ok && response.body) {
          onConnection({ status: "open", message: "SSE 연결됨" });
          await readEvents(response.body, (data) => {
            if (signal.aborted) return;
            failures = 0;
            renewing = true;
            onPayload(parseJson(data));
          });
          if (renewing) {
            await new Promise((resolve) => setTimeout(resolve, RENEW_MS));
            continue;
          }
        }
      } catch {
        // 연결이 끊긴 경우다. 아래에서 잠시 기다렸다가 다시 연결한다.
        renewing = false;
      }
      if (signal.aborted) return;
      onConnection({ status: "retrying", message: "SSE 연결이 끊겨 다시 연결합니다." });
      const delay = Math.min(MAX_RETRY_MS, 1000 * 2 ** failures);
      failures += 1;
      await new Promise((resolve) => setTimeout(resolve, delay));
    }
  }

  void run();
  return () => controller.abort();
}
