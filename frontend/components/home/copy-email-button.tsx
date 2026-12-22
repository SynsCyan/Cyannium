"use client";

import { Copy } from "lucide-react";
import { useCopy } from "./use-copy";

export default function CopyEmailButton({ email }: { email: string }) {
  const copy = useCopy();

  return (
    <button
      type="button"
      onClick={() => copy(email)}
      className="border-border bg-surface-subtle text-foreground hover:border-border-hover inline-flex h-10 items-center gap-2 rounded-xl border px-4 font-mono text-xs font-medium transition-colors sm:text-[13px]"
    >
      <Copy className="text-primary size-3.5" aria-hidden="true" />
      {email}
    </button>
  );
}
