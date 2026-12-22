"use client";

import { useState, type FormEvent } from "react";
import { UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { authFetch } from "@/lib/auth-fetch";
import { errorMessage } from "./types";

type Result = { ok: boolean; message: string };

// 가입 링크를 메일로 보낸다. 받은 사람은 링크를 열어 비밀번호를 정하고 가입한다.
export default function InviteDialog() {
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [sending, setSending] = useState(false);
  const [result, setResult] = useState<Result | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!email.trim() || sending) return;
    setSending(true);
    setResult(null);
    try {
      const response = await authFetch("/admin/mail/invite", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim() }),
      });
      if (!response.ok) throw new Error(await errorMessage(response, "가입 링크를 보내지 못했습니다."));
      const data: { message: string } = await response.json();
      setResult({ ok: true, message: data.message });
      setEmail("");
    } catch (err) {
      setResult({ ok: false, message: err instanceof Error ? err.message : "백엔드에 연결할 수 없습니다." });
    } finally {
      setSending(false);
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) setResult(null);
      }}
    >
      <DialogTrigger asChild>
        <Button variant="outline">
          <UserPlus aria-hidden="true" />
          가입 링크 보내기
        </Button>
      </DialogTrigger>
      <DialogContent>
        <form onSubmit={handleSubmit} className="grid gap-4">
          <DialogHeader>
            <DialogTitle>가입 링크 보내기</DialogTitle>
            <DialogDescription>
              받은 사람은 메일의 링크를 열어 비밀번호를 정하면 가입됩니다. 링크는 한 번만 쓸 수 있습니다.
            </DialogDescription>
          </DialogHeader>
          <Field>
            <FieldLabel htmlFor="invite-email">받는 사람 이메일</FieldLabel>
            <Input
              id="invite-email"
              type="email"
              placeholder="name@example.com"
              value={email}
              onChange={(event) => {
                setEmail(event.target.value);
                setResult(null);
              }}
              disabled={sending}
              required
            />
          </Field>
          {result && (
            <p
              role={result.ok ? "status" : "alert"}
              className={result.ok ? "text-sm text-emerald-600 dark:text-emerald-400" : "text-destructive text-sm"}
            >
              {result.message}
            </p>
          )}
          <DialogFooter>
            <Button type="submit" disabled={sending || !email.trim()}>
              {sending ? "보내는 중…" : "보내기"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
