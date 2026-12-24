"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { RealtimeChannel } from "@supabase/supabase-js";
import { getSupabase } from "@/lib/supabase";
import { isPresenceStatus, MAX_CHAT_LENGTH, type ChatMessage, type PresenceStatus } from "./types";

type Presence = { status?: unknown; at?: unknown };

const CHAT_EVENT = "chat";
// 오래 켜 두어도 화면이 느려지지 않도록 최근 글만 남긴다.
const MAX_MESSAGES = 200;

// 다른 브라우저가 보낸 값이라 형식을 확인한다. 시각은 받은 때로 적는다.
function readMessage(payload: unknown): ChatMessage | null {
  const { id, senderId, text } = (payload ?? {}) as Record<string, unknown>;
  if (typeof id !== "string" || typeof senderId !== "number" || typeof text !== "string") return null;
  if (!text.trim() || text.length > MAX_CHAT_LENGTH) return null;
  return { id, senderId, text, at: Date.now() };
}

function addMessage(messages: ChatMessage[], added: ChatMessage): ChatMessage[] {
  if (messages.some(({ id }) => id === added.id)) return messages;
  return [...messages, added].slice(-MAX_MESSAGES);
}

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

// 팀원의 접속 상태와 채팅 글을 Supabase Realtime으로 주고받는다. 서버에는 저장하지 않는다.
export function useTeamPresence(channelName: string, me: number | null, status: PresenceStatus) {
  const [statuses, setStatuses] = useState<Record<string, PresenceStatus>>({});
  const [connected, setConnected] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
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
        me === null
          ? undefined
          : { config: { presence: { key: String(me) }, broadcast: { ack: true } } }
      );
      channel = opened;
      opened
        .on("presence", { event: "sync" }, () => {
          if (active) setStatuses(readStatuses(opened));
        })
        .on("broadcast", { event: CHAT_EVENT }, ({ payload }) => {
          const message = readMessage(payload);
          if (active && message) setMessages((previous) => addMessage(previous, message));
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

  // 보냈으면 true. 서버가 받았다고 답한 글만 내 화면에 넣는다.
  const sendMessage = useCallback(
    async (text: string): Promise<boolean> => {
      const channel = channelRef.current;
      if (!channel || me === null) return false;
      const message: ChatMessage = { id: crypto.randomUUID(), senderId: me, text, at: Date.now() };
      const { id, senderId } = message;
      const result = await channel
        .send({ type: "broadcast", event: CHAT_EVENT, payload: { id, senderId, text } })
        .catch(() => "error");
      if (result !== "ok") return false;
      setMessages((previous) => addMessage(previous, message));
      return true;
    },
    [me]
  );

  return { statuses, connected, messages, sendMessage };
}
