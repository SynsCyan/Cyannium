"use client";

import { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, BookUser } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useRequireLogin } from "@/lib/use-require-login";
import ComposeForm, { useComposeForm } from "./mail/compose-form";
import Inbox from "./mail/inbox";
import InviteDialog from "./mail/invite-dialog";
import type { ReplyDraft } from "./mail/types";

type View = "inbox" | "write";

const VIEWS: { value: View; label: string }[] = [
  { value: "inbox", label: "받은편지함" },
  { value: "write", label: "메일 쓰기" },
];

export default function AdminMail() {
  const isLoggedIn = useRequireLogin();
  // 주소록에서 ?to=주소로 들어오면 그 주소로 쓰기 화면을 연다.
  const initialTo = useSearchParams().get("to") ?? "";
  const [view, setView] = useState<View>(initialTo ? "write" : "inbox");
  // 쓰기 화면에 다녀와도 쓰던 내용이 남도록 여기에 둔다.
  const compose = useComposeForm(initialTo);
  if (!isLoggedIn) return null;

  function reply(draft: ReplyDraft) {
    compose.startReply(draft);
    setView("write");
  }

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
          <Button variant="outline" asChild>
            <Link href="/admin/mail/contacts">
              <BookUser aria-hidden="true" />
              주소록
            </Link>
          </Button>
        </div>
        <div className="flex items-center gap-2 sm:ml-auto">
          <InviteDialog />
          <Button variant="ghost" size="sm" asChild>
            <Link href="/admin">
              <ArrowLeft aria-hidden="true" />
              오피스로 돌아가기
            </Link>
          </Button>
        </div>
      </div>

      {/* 받은편지함은 숨겨 두기만 해서, 쓰기 화면에 다녀와도 보던 페이지가 남는다. */}
      <div hidden={view !== "inbox"}>
        <Inbox onReply={reply} />
      </div>
      <div hidden={view !== "write"}>
        <ComposeForm compose={compose} />
      </div>
    </>
  );
}
