"use client";

import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { authFetch } from "@/lib/auth-fetch";
import MailList from "./mail-list";
import { errorMessage, type InboxResponse, type ReplyDraft } from "./types";

type Result = {
  // 어느 요청의 결과인지. 지금 요청과 다르면 아직 불러오는 중이다.
  key: string;
  data: InboxResponse | null;
  error: string | null;
};

export default function Inbox({ onReply }: { onReply: (draft: ReplyDraft) => void }) {
  // Resend는 전체 개수 없이 "이 메일 다음"으로 넘긴다. 지나온 페이지의 시작점을 쌓아 이전으로 돌아간다.
  const [cursors, setCursors] = useState<(string | null)[]>([null]);
  // 새로고침 버튼을 누를 때마다 늘려 같은 페이지를 다시 부른다.
  const [reloads, setReloads] = useState(0);
  const [result, setResult] = useState<Result | null>(null);
  const page = cursors.length;
  const cursor = cursors[cursors.length - 1];
  const requestKey = `${cursor ?? ""}:${reloads}`;
  const loading = result?.key !== requestKey;
  // 새 페이지를 불러오는 동안에도 이전 목록을 보여 준다.
  const data = result?.data ?? null;
  const error = loading ? null : (result?.error ?? null);

  useEffect(() => {
    let active = true;
    const query = cursor ? `?after=${encodeURIComponent(cursor)}` : "";
    authFetch(`/admin/mail/inbox${query}`)
      .then(async (response) => {
        if (!response.ok) throw new Error(await errorMessage(response, "받은편지함을 불러오지 못했습니다."));
        const body: InboxResponse = await response.json();
        if (active) setResult({ key: requestKey, data: body, error: null });
      })
      .catch((err: unknown) => {
        const message = err instanceof Error ? err.message : "백엔드에 연결할 수 없습니다.";
        if (active) setResult({ key: requestKey, data: null, error: message });
      });
    return () => {
      active = false;
    };
  }, [cursor, requestKey]);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <p className="text-muted-foreground text-sm">
          hi@cyannium.com으로 받은 메일입니다. 메일을 누르면 내용을 볼 수 있습니다.
        </p>
        <Button variant="ghost" size="sm" disabled={loading} onClick={() => setReloads((count) => count + 1)}>
          <RefreshCw aria-hidden="true" className={loading ? "animate-spin" : undefined} />
          새로고침
        </Button>
      </div>

      {error ? (
        <p role="alert" className="border-destructive/40 text-destructive rounded-xl border px-4 py-6 text-sm">
          {error}
        </p>
      ) : !data ? (
        <p className="text-muted-foreground py-16 text-center text-sm">불러오는 중...</p>
      ) : (
        <MailList mails={data.mails} pageKey={String(cursor)} onReply={onReply} />
      )}

      {(page > 1 || data?.next_cursor) && (
        <nav aria-label="받은편지함 페이지" className="flex items-center justify-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            disabled={loading || page === 1}
            onClick={() => setCursors((previous) => previous.slice(0, -1))}
          >
            <ChevronLeft aria-hidden="true" />
            이전
          </Button>
          <span className="text-muted-foreground text-sm tabular-nums">{page}페이지</span>
          <Button
            variant="ghost"
            size="sm"
            disabled={loading || !data?.next_cursor}
            onClick={() => data?.next_cursor && setCursors((previous) => [...previous, data.next_cursor])}
          >
            다음
            <ChevronRight aria-hidden="true" />
          </Button>
        </nav>
      )}
    </div>
  );
}
