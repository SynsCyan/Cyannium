"use client";

import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useRequireLogin } from "@/lib/use-require-login";
import { AgentAvatar } from "./office/agent-avatar";
import { AGENTS } from "./office/agents";
import { PERSONA_PAGES } from "./persona/persona-pages";

const PERSONA_AGENT = AGENTS.find(({ id }) => id === "agent_persona");

export default function AdminPersona() {
  if (!useRequireLogin()) return null;

  return (
    <>
      <div className="flex flex-wrap items-center gap-3">
        <AgentAvatar emblem="persona" className="size-10 shrink-0" />
        <div className="min-w-0">
          <h1 className="text-xl font-bold tracking-tight">페르소나 관리</h1>
          {PERSONA_AGENT && (
            <p className="text-muted-foreground text-sm break-keep">
              {PERSONA_AGENT.name} 에이전트 · {PERSONA_AGENT.duty}
            </p>
          )}
        </div>
        <Button variant="ghost" size="sm" className="sm:ml-auto" asChild>
          <Link href="/admin">
            <ArrowLeft aria-hidden="true" />
            오피스로 돌아가기
          </Link>
        </Button>
      </div>

      <p className="text-muted-foreground text-sm">
        페르소나 페이지 {PERSONA_PAGES.length}개를 관리합니다.
      </p>
      <div className="grid gap-4 sm:grid-cols-2">
        {PERSONA_PAGES.map((page) => (
          <Card key={page.id}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                {page.name}
                <span className="bg-muted text-muted-foreground rounded-full px-2 py-0.5 text-xs font-semibold">
                  {page.ready ? "운영 중" : "준비 중"}
                </span>
              </CardTitle>
              <CardDescription className="break-keep">{page.description}</CardDescription>
            </CardHeader>
            <CardContent className="flex items-center justify-between gap-3">
              <code className="text-muted-foreground text-xs">{page.href}</code>
              <Button variant="outline" size="sm" asChild>
                <Link href={page.href}>
                  페이지 열기
                  <ArrowRight aria-hidden="true" />
                </Link>
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </>
  );
}
