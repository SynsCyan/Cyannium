"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuthStore } from "@/stores/auth-store";
import { apiUrl } from "@/lib/api";

type Message = { role: string; text: string };

type ChatResponse = { answer: string };

export default function Chat() {
  const router = useRouter();
  const isLoggedIn = useAuthStore((state) => state.isLoggedIn);
  const isReady = useAuthStore((state) => state.isReady);

  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [sending, setSending] = useState(false);

  const conversation = useRef<HTMLElement>(null);

  // 저장된 로그인을 확인한 뒤에도 로그인 상태가 아니면 로그인 화면으로 보낸다.
  useEffect(() => {
    if (isReady && !isLoggedIn) router.replace("/login");
  }, [isReady, isLoggedIn, router]);

  useEffect(() => {
    const panel = conversation.current;
    if (panel) panel.scrollTop = panel.scrollHeight;
  }, [messages, sending]);

  if (!isLoggedIn) return null;

  async function sendQuestion(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = question.trim();
    if (!text || sending) return;

    setMessages((previous) => [...previous, { role: "나", text }]);
    setQuestion("");
    setSending(true);

    try {
      const response = await fetch(apiUrl("/chat"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: text }),
      });
      if (!response.ok) throw new Error("요청 실패");

      const { answer }: ChatResponse = await response.json();
      setMessages((previous) => [
        ...previous,
        { role: "CyanNium", text: answer },
      ]);
    } catch {
      setMessages((previous) => [
        ...previous,
        { role: "오류", text: "백엔드에 연결할 수 없습니다." },
      ]);
    } finally {
      setSending(false);
    }
  }

  return (
    // 네비게이션 바(h-14 + 하단 테두리 1px)를 뺀 높이 안에서만 대화가 스크롤된다.
    <main className="mx-auto flex h-[calc(100svh-3.5rem-1px)] w-full max-w-[760px] flex-col px-3 pb-2">
      <h1 className="py-2 text-2xl font-bold">CyanNium</h1>

      <section
        ref={conversation}
        role="log"
        aria-label="대화 기록"
        className="min-h-0 flex-1 overflow-y-auto [overflow-wrap:anywhere]"
      >
        {messages.map((message, index) => {
          const mine = message.role === "나";
          return (
            <article
              key={index}
              aria-label={mine ? "내 질문" : message.role}
              className={
                mine
                  ? "bg-muted mt-6 mb-3 ml-auto w-fit max-w-[80%] rounded-xl px-3 py-2 leading-relaxed whitespace-pre-wrap"
                  : "mb-6 leading-relaxed whitespace-pre-wrap"
              }
            >
              {!mine && <strong>{message.role}</strong>}
              <div>{message.text}</div>
            </article>
          );
        })}
        {sending && <p>CyanNium이 답변을 준비하고 있습니다.</p>}
      </section>

      <form onSubmit={sendQuestion} className="flex items-center gap-2 py-2">
        <Label htmlFor="question">질문</Label>
        <Input
          id="question"
          placeholder="질문을 입력하세요"
          value={question}
          onChange={(event) => setQuestion(event.target.value)}
          required
          className="min-w-0 flex-1"
        />
        <Button disabled={sending} type="submit">
          {sending ? "응답 대기 중" : "보내기"}
        </Button>
      </form>
    </main>
  );
}
