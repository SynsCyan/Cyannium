import { create } from "zustand";
import { persist } from "zustand/middleware";

type Theme = "light" | "dark";

type ThemeState = {
  theme: Theme;
  toggleTheme: () => void;
};

// 저장 키는 app/layout.tsx의 테마 초기화 스크립트와 같아야 한다.
export const THEME_STORAGE_KEY = "cyannium-theme";

export const useThemeStore = create<ThemeState>()(
  persist(
    (set) => ({
      // 처음 온 사람에게는 다크 모드를 보여 준다.
      theme: "dark",
      toggleTheme: () =>
        set((state) => ({ theme: state.theme === "dark" ? "light" : "dark" })),
    }),
    // 서버 렌더와 첫 클라이언트 렌더를 맞추기 위해 마운트 후 수동으로 복원한다.
    { name: THEME_STORAGE_KEY, skipHydration: true }
  )
);
