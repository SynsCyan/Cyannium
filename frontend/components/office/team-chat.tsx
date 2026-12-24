"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { MAX_CHAT_LENGTH, type ChatMessage, type TeamMember } from "./types";

const TIME = new Intl.DateTimeFormat("ko-KR", { hour: "numeric", minute: "2-digit" });

type TeamChatProps = {
  me: number;
  members: TeamMember[];
  messages: ChatMessage[];
  connected: boolean;
  onSend: (text: string) => Promise<boolean>;
};

// 팀 오피스 화면에서만 쓰는 채팅. 지금 이 화면을 열어 둔 팀원끼리만 주고받는다.
export default function TeamChat({ me, members, messages, connected, onSend }: TeamChatProps) {
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [failed, setFailed] = useState(false);
  const log = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (log.current) log.current.scrollTop = log.current.scrollHeight;
  }, [messages]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const body = text.trim();
    if (!body || sending || !connected) return;
    setSending(true);
    setFailed(false);
    const sent = await onSend(body);
    // 보내는 동안 새로 쓴 내용은 지우지 않는다.
    if (sent) setText((current) => (current.trim() === body ? "" : current));
    setFailed(!sent);
    setSending(false);
  }

  return (
    <Card>
      <CardContent className="space-y-3">
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <h2 className="text-base font-semibold">팀 채팅</h2>
          <p className="text-muted-foreground text-sm break-keep">
            대화는 저장되지 않아 이 화면을 나가면 사라집니다.
          </p>
        </div>
        <div
          ref={log}
          role="log"
          aria-label="팀 채팅 대화"
          tabIndex={0}
          className="border-border bg-surface-subtle h-80 space-y-3 overflow-y-auto rounded-lg border p-4"
        >
          {messages.length === 0 && (
            <p className="text-muted-foreground text-sm">아직 대화가 없습니다. 첫 글을 남겨 보세요.</p>
          )}
          {messages.map((message) => {
            const sender = members.find(({ id }) => id === message.senderId);
            if (!sender) return null;
            const mine = sender.id === me;
            return (
              <div key={message.id} className={`flex flex-col gap-1 ${mine ? "items-end" : "items-start"}`}>
                <p className="text-sm">
                  <span className="font-semibold">{sender.name}</span>{" "}
                  <span className="text-muted-foreground">
                    {sender.nickname} · {TIME.format(message.at)}
                  </span>
                </p>
                <p
                  className={`max-w-[80%] rounded-xl px-3.5 py-2 text-[15px] [overflow-wrap:anywhere] whitespace-pre-wrap ${
                    mine ? "bg-primary text-primary-foreground" : "bg-card border-border border"
                  }`}
                >
                  {message.text}
                </p>
              </div>
            );
          })}
        </div>
        {failed && (
          <p role="alert" className="text-destructive text-sm break-keep">
            글을 보내지 못했습니다. 잠시 후 다시 보내 주세요.
          </p>
        )}
        <form onSubmit={handleSubmit} className="flex gap-2">
          <Input
            aria-label="보낼 내용"
            placeholder={connected ? "팀원에게 보낼 내용을 입력하세요" : "실시간 연결 중…"}
            autoComplete="off"
            maxLength={MAX_CHAT_LENGTH}
            className="h-9"
            value={text}
            onChange={(event) => setText(event.target.value)}
          />
          <Button type="submit" size="lg" disabled={!connected || sending || !text.trim()}>
            <Send aria-hidden="true" />
            보내기
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
