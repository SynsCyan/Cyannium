"use client";

import { useState, type FormEvent } from "react";
import { BookUser, UserPlus } from "lucide-react";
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
import InviteContactList from "./invite-contact-list";
import { errorMessage } from "./types";

type Result = { ok: boolean; message: string };

// 가입 링크를 메일로 보낸다. 받은 사람은 링크를 열어 비밀번호를 정하고 가입한다.
export default function InviteDialog() {
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [bookOpen, setBookOpen] = useState(false);
  const [sendingEmail, setSendingEmail] = useState<string | null>(null);
  const [sentEmails, setSentEmails] = useState<ReadonlySet<string>>(new Set());
  const [result, setResult] = useState<Result | null>(null);

  const sending = sendingEmail !== null;

  async function sendInvite(target: string): Promise<boolean> {
    if (!target || sending) return false;
    setSendingEmail(target);
    setResult(null);
    try {
      const response = await authFetch("/admin/mail/invite", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: target }),
      });
      if (!response.ok) throw new Error(await errorMessage(response, "가입 링크를 보내지 못했습니다."));
      const data: { message: string } = await response.json();
      setResult({ ok: true, message: data.message });
      setSentEmails((prev) => new Set(prev).add(target));
      return true;
    } catch (err) {
      setResult({ ok: false, message: err instanceof Error ? err.message : "백엔드에 연결할 수 없습니다." });
      return false;
    } finally {
      setSendingEmail(null);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (await sendInvite(email.trim())) setEmail("");
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) {
          setResult(null);
          setBookOpen(false);
          setSentEmails(new Set());
        }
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
            <div className="flex gap-2">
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
              <Button type="button" variant="outline" aria-expanded={bookOpen} onClick={() => setBookOpen((prev) => !prev)}>
                <BookUser aria-hidden="true" />
                주소록
              </Button>
            </div>
          </Field>
          {bookOpen && (
            <InviteContactList sendingEmail={sendingEmail} sentEmails={sentEmails} onSend={(target) => void sendInvite(target)} />
          )}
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
