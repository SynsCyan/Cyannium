"use client";

import { useEffect } from "react";
import { useToastStore } from "@/stores/toast-store";

export default function Toast() {
  const message = useToastStore((state) => state.message);
  const hide = useToastStore((state) => state.hide);

  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(hide, 1900);
    return () => clearTimeout(timer);
  }, [message, hide]);

  return (
    <div
      role="status"
      aria-live="polite"
      className={`border-primary bg-card text-foreground fixed right-5 bottom-5 z-50 rounded-xl border px-4 py-2.5 font-mono text-xs font-medium transition-all duration-200 ${
        message ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-3.5 opacity-0"
      }`}
    >
      {message}
    </div>
  );
}
