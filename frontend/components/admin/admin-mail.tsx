"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { MailForm, useMailForm } from "@/components/mail-form";
import { Button } from "@/components/ui/button";
import { useRequireLogin } from "@/lib/use-require-login";
import MailList from "./mail/mail-list";
import { SAMPLE_MAILS } from "./mail/sample-mails";

type View = "list" | "write";

const VIEWS: { value: View; label: string }[] = [
  { value: "list", label: "메일 목록" },
  { value: "write", label: "메일 쓰기" },
];

export default function AdminMail() {
  const isLoggedIn = useRequireLogin();
  const [view, setView] = useState<View>("list");
  // 쓰기 화면에 다녀와도 보던 페이지와 쓰던 내용이 남도록 여기에 둔다.
  const [page, setPage] = useState(1);
  const mail = useMailForm();
  if (!isLoggedIn) return null;

  return (
    <>
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-xl font-bold tracking-tight">메일 관리</h1>
        <div className="flex gap-2">
          {VIEWS.map(({ value, label }) => (
            <Button
              key={value}
              variant={view === value ? "default" : "outline"}
              aria-pressed={view === value}
              onClick={() => setView(value)}
            >
              {label}
            </Button>
          ))}
        </div>
        <Button variant="ghost" size="sm" className="sm:ml-auto" asChild>
          <Link href="/admin">
            <ArrowLeft aria-hidden="true" />
            오피스로 돌아가기
          </Link>
        </Button>
      </div>

      {view === "list" ? (
        <div className="space-y-3">
          <p className="text-muted-foreground text-sm">
            예시 메일 {SAMPLE_MAILS.length}통입니다. 실제 메일함은 아직 연결되지 않았습니다.
          </p>
          <MailList mails={SAMPLE_MAILS} page={page} onPageChange={setPage} />
        </div>
      ) : (
        <div className="space-y-5">
          <MailForm mail={mail} />
        </div>
      )}
    </>
  );
}
