"use client";

import { useEffect, useRef, useState } from "react";
import type { RealtimeChannel } from "@supabase/supabase-js";
import { getSupabase } from "@/lib/supabase";
import { isPresenceStatus, type PresenceStatus } from "./types";

type Presence = { status?: unknown; at?: unknown };

// 같은 이름의 채널은 이전 연결이 끝난 뒤에만 다시 열 수 있다.
let closing: Promise<unknown> = Promise.resolve();

// 여러 탭에서 접속했으면 가장 최근에 바꾼 상태를 쓴다.
function readStatuses(channel: RealtimeChannel): Record<string, PresenceStatus> {
  const statuses: Record<string, PresenceStatus> = {};
  for (const [id, entries] of Object.entries(channel.presenceState<Presence>())) {
    const latest = [...entries].sort((a, b) => Number(b.at) - Number(a.at))[0];
    if (isPresenceStatus(latest?.status)) statuses[id] = latest.status;
  }
  return statuses;
}

// 팀원의 접속 상태를 Supabase Realtime으로 주고받는다. 서버에는 저장하지 않는다.
export function useTeamPresence(channelName: string, me: number | null, status: PresenceStatus) {
  const [statuses, setStatuses] = useState<Record<string, PresenceStatus>>({});
  const [connected, setConnected] = useState(false);
  // 새 채팅 글이 왔다는 신호를 받을 때마다 늘어난다. 글 내용은 백엔드에서 따로 받는다.
  const [chatSignal, setChatSignal] = useState(0);
  const channelRef = useRef<RealtimeChannel | null>(null);
  const statusRef = useRef(status);

  useEffect(() => {
    let active = true;
    let channel: RealtimeChannel | null = null;

    closing.then(() => {
      const supabase = getSupabase();
      if (!active || !supabase) return;
      // 자리가 없는 관리자는 보기만 하고 자신을 알리지 않는다.
      const opened = supabase.channel(
        channelName,
        me === null ? undefined : { config: { presence: { key: String(me) } } }
      );
      channel = opened;
      opened
        .on("presence", { event: "sync" }, () => {
          if (active) setStatuses(readStatuses(opened));
        })
        .on("broadcast", { event: "chat" }, () => {
          if (active) setChatSignal((count) => count + 1);
        })
        .subscribe((state) => {
          if (!active) return;
          const joined = state === "SUBSCRIBED";
          setConnected(joined);
          channelRef.current = joined ? opened : null;
          if (joined && me !== null) {
            void opened.track({ status: statusRef.current, at: Date.now() });
          }
        });
    });

    return () => {
      active = false;
      channelRef.current = null;
      if (channel) closing = getSupabase()?.removeChannel(channel).catch(() => null) ?? closing;
    };
  }, [channelName, me]);

  useEffect(() => {
    statusRef.current = status;
    if (me !== null) void channelRef.current?.track({ status, at: Date.now() });
  }, [status, me]);

  return { statuses, connected, chatSignal };
}
