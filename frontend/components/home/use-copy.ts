"use client";

import { useToastStore } from "@/stores/toast-store";

// 글자를 클립보드에 복사하고 토스트로 알려 준다.
export function useCopy() {
  const show = useToastStore((state) => state.show);

  return async function copy(text: string) {
    try {
      await navigator.clipboard.writeText(text);
      show(`복사됨: ${text}`);
    } catch {
      show("복사에 실패했어요.");
    }
  };
}
