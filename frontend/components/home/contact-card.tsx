"use client";

import { Mail } from "lucide-react";
import { useMailStore } from "@/stores/mail-store";
import { CONTACT_EMAIL } from "./site-info";
import { useCopy } from "./use-copy";

export default function ContactCard() {
  const copy = useCopy();
  const setMailOpen = useMailStore((state) => state.setOpen);

  return (
    <section
      id="contact"
      className="cy-card flex scroll-mt-24 flex-col gap-4 rounded-2xl p-5 md:col-span-3 md:flex-row md:items-center md:justify-between"
    >
      <div className="flex items-center gap-3">
        <span className="text-faint font-mono text-[11px] font-semibold">CONTACT</span>
        <span className="text-mint-ink font-mono text-[10.5px]">EMAIL ROUTING</span>
      </div>

      <div className="flex flex-col gap-2.5 sm:flex-row">
        <button
          type="button"
          onClick={() => copy(CONTACT_EMAIL)}
          className="border-border bg-surface-subtle hover:border-border-hover rounded-xl border p-2.5 text-left transition-colors"
        >
          <div className="font-mono text-xs font-semibold">{CONTACT_EMAIL}</div>
          <div className="text-faint mt-0.5 text-[11px]">문의 · 눌러서 복사</div>
        </button>
        <button
          type="button"
          onClick={() => setMailOpen(true)}
          className="border-border bg-surface-subtle hover:border-border-hover inline-flex items-center gap-2 rounded-xl border p-2.5 text-left transition-colors"
        >
          <Mail className="text-primary size-4" aria-hidden="true" />
          <div>
            <div className="text-xs font-semibold">바로 메일 보내기</div>
            <div className="text-faint mt-0.5 text-[11px]">이 사이트에서 작성</div>
          </div>
        </button>
      </div>

      <div className="text-faint flex items-center gap-4 font-mono text-[11px]">
        <span>GitHub · SynsCyan</span>
        <span>Cloudflare Email Routing</span>
      </div>
    </section>
  );
}
