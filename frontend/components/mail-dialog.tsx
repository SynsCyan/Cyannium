"use client";

import { Mail } from "lucide-react";
import { MailForm, useMailForm } from "@/components/mail-form";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useMailStore } from "@/stores/mail-store";

export default function MailDialog() {
  const open = useMailStore((state) => state.open);
  const setOpen = useMailStore((state) => state.setOpen);
  const mail = useMailForm();

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="rounded-2xl p-6 sm:max-w-xl">
        <DialogHeader className="flex-row items-start gap-3 pr-8 text-left">
          <div className="bg-muted flex size-10 shrink-0 items-center justify-center rounded-xl">
            <Mail className="size-5" />
          </div>
          <div>
            <DialogTitle className="text-lg font-semibold">메일 보내기</DialogTitle>
            <DialogDescription>
              아래에서 바로 보내거나, 본인 메일함에서 직접 발송하셔도 됩니다.
            </DialogDescription>
          </div>
        </DialogHeader>

        <MailForm mail={mail} />
      </DialogContent>
    </Dialog>
  );
}
