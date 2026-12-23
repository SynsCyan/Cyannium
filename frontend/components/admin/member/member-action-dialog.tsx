"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { ACTION_LABELS, requestMembers, type Member, type MemberAction } from "./types";

const DESCRIPTIONS: Record<MemberAction, string> = {
  ban: "정지하면 바로 로그인할 수 없게 됩니다. 나중에 해제할 수 있습니다.",
  unban: "해제하면 다시 로그인할 수 있습니다.",
  delete: "계정을 삭제하면 되돌릴 수 없습니다. 주소록에 있는 정보는 그대로 남습니다.",
};

// 정지·해제·삭제를 한 번 더 확인한다. 삭제는 이메일을 직접 입력해야 할 수 있다.
export default function MemberActionDialog({
  member,
  action,
  onClose,
  onDone,
}: {
  member: Member;
  action: MemberAction;
  onClose: () => void;
  onDone: (message: string) => void;
}) {
  const [typed, setTyped] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const label = ACTION_LABELS[action];
  const confirmed = action !== "delete" || typed.trim().toLowerCase() === member.email.toLowerCase();

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || !confirmed) return;
    setBusy(true);
    setError("");
    try {
      if (action === "delete") {
        await requestMembers(`/${member.id}`, "DELETE", { confirm_email: typed.trim() });
      } else {
        await requestMembers(`/${member.id}/ban`, "PUT", { banned: action === "ban" });
      }
      onDone(`${member.email} 계정: ${label} 완료`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "처리하지 못했습니다.");
      setBusy(false);
    }
  }

  return (
    <Dialog open onOpenChange={(open) => !open && !busy && onClose()}>
      <DialogContent>
        <form onSubmit={handleSubmit} className="grid gap-4">
          <DialogHeader>
            <DialogTitle>회원 {label}</DialogTitle>
            <DialogDescription className="break-keep">
              <strong className="text-foreground break-all">{member.email}</strong>
              <br />
              {DESCRIPTIONS[action]}
            </DialogDescription>
          </DialogHeader>
          {action === "delete" && (
            <Field>
              <FieldLabel htmlFor="confirm-member-email">확인을 위해 회원의 이메일을 입력해 주세요</FieldLabel>
              <Input
                id="confirm-member-email"
                autoComplete="off"
                value={typed}
                onChange={(event) => setTyped(event.target.value)}
                disabled={busy}
              />
            </Field>
          )}
          {error && (
            <p role="alert" className="text-destructive text-sm break-keep">
              {error}
            </p>
          )}
          <DialogFooter>
            <Button type="button" variant="outline" disabled={busy} onClick={onClose}>
              취소
            </Button>
            <Button type="submit" variant={action === "unban" ? "default" : "destructive"} disabled={busy || !confirmed}>
              {busy ? "처리하는 중…" : label}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
