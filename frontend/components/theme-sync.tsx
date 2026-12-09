"use client";

import { useEffect } from "react";
import { useThemeStore } from "@/stores/theme-store";

export default function ThemeSync() {
  const theme = useThemeStore((state) => state.theme);

  useEffect(() => {
    useThemeStore.persist.rehydrate();
  }, []);

  useEffect(() => {
    if (!useThemeStore.persist.hasHydrated()) return;
    // 복원 직후에는 렌더 시점의 theme 값이 오래된 값일 수 있으므로 스토어에서 직접 읽는다.
    document.documentElement.classList.toggle(
      "dark",
      useThemeStore.getState().theme === "dark"
    );
  }, [theme]);

  return null;
}
