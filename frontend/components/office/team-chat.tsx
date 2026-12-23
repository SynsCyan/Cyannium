"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { authFetch } from "@/lib/auth-fetch";
import type { ChatMessage } from "./types";

const PATH = "/office/chat/messages";
const MAX_LENGTH = 2000;
// 실시간 신호를 놓쳐도 새 글이 보이도록 주기적으로 확인한다.
const POLL_MS = 20_000;

const TIME = new Intl.DateTimeFormat("ko-KR", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await authFetch(path, init);
  } catch {
    throw new Error("백엔드 서버에 연결할 수 없습니다.");
  }
  const data = await response.json().catch(() => null);
  if (!response.ok || data === null) {
    throw new Error(typeof data?.detail === "string" ? data.detail : "채팅을 처리하지 못했습니다.");
  }
  return data as T;
}

function messageOf(error: unknown): string {
  return error instanceof Error ? error.message : "채팅을 처리하지 못했습니다.";
}

// 팀 채팅. 팀원이 각자 서버에서 쓴 글도 함께 보인다.
export default function TeamChat({ me, signal }: { me: number; signal: number }) {
  const [messages, setMessages] = useState<ChatMessage[] | null>(null);
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [sendError, setSendError] = useState("");
  const lastId = useRef<number | null>(null);
  const log = useRef<HTMLDivElement>(null);

  // 마지막으로 본 글 다음부터 받는다. 동시에 여러 번 받아도 같은 글은 한 번만 넣는다.
  const refresh = useCallback(async () => {
    try {
      const after = lastId.current;
      const data = await request<{ messages: ChatMessage[] }>(after === null ? PATH : `${PATH}?after_id=${after}`);
      setLoadError("");
      const newest = data.messages.at(-1)?.id ?? 0;
      lastId.current = Math.max(lastId.current ?? 0, newest);
      setMessages((previous) => {
        const known = new Set(previous?.map(({ id }) => id));
        const added = data.messages.filter(({ id }) => !known.has(id));
        if (previous && added.length === 0) return previous;
        return [...(previous ?? []), ...added].sort((a, b) => a.id - b.id);
      });
    } catch (error) {
      setLoadError(messageOf(error));
    }
  }, []);

  useEffect(() => {
    // 화면이 그려진 뒤에 부른다.
    const first = setTimeout(refresh, 0);
    const timer = setInterval(refresh, POLL_MS);
    return () => {
      clearTimeout(first);
      clearInterval(timer);
    };
  }, [refresh, signal]);

  useEffect(() => {
    if (log.current) log.current.scrollTop = log.current.scrollHeight;
  }, [messages]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const body = text.trim();
    if (!body || sending) return;
    setSending(true);
    setSendError("");
    try {
      await request<ChatMessage>(PATH, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: body }),
      });
      setText("");
      await refresh();
    } catch (error) {
      setSendError(messageOf(error));
    } finally {
      setSending(false);
    }
  }

  const error = sendError || loadError;

  return (
    <Card>
      <CardContent className="space-y-3">
        <h2 className="text-base font-semibold">팀 채팅</h2>
        <div
          ref={log}
          role="log"
          aria-label="팀 채팅 대화"
          tabIndex={0}
          className="border-border bg-surface-subtle h-80 space-y-3 overflow-y-auto rounded-lg border p-4"
        >
          {messages === null ? (
            !loadError && <p className="text-muted-foreground text-sm">대화를 불러오는 중…</p>
          ) : messages.length === 0 ? (
            <p className="text-muted-foreground text-sm">아직 대화가 없습니다. 첫 글을 남겨 보세요.</p>
          ) : (
            messages.map((message) => {
              const mine = message.sender_id === me;
              return (
                <div key={message.id} className={`flex flex-col gap-1 ${mine ? "items-end" : "items-start"}`}>
                  <p className="text-sm">
                    <span className="font-semibold">{message.sender_name}</span>{" "}
                    <span className="text-muted-foreground">
                      {message.sender_nickname} · {TIME.format(new Date(message.created_at))}
                    </span>
                  </p>
                  <p
                    className={`max-w-[80%] rounded-xl px-3.5 py-2 text-[15px] [overflow-wrap:anywhere] whitespace-pre-wrap ${
                      mine ? "bg-primary text-primary-foreground" : "bg-card border-border border"
                    }`}
                  >
                    {message.body}
                  </p>
                </div>
              );
            })
          )}
        </div>
        {error && (
          <p role="alert" className="text-destructive text-sm break-keep">
            {error}
          </p>
        )}
        <form onSubmit={handleSubmit} className="flex gap-2">
          <Input
            aria-label="보낼 내용"
            placeholder="팀원에게 보낼 내용을 입력하세요"
            autoComplete="off"
            maxLength={MAX_LENGTH}
            className="h-9"
            value={text}
            onChange={(event) => setText(event.target.value)}
          />
          <Button type="submit" size="lg" disabled={sending || !text.trim()}>
            <Send aria-hidden="true" />
            보내기
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
