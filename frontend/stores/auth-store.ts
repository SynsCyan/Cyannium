import { create } from "zustand";

type AuthState = {
  isLoggedIn: boolean;
  setLoggedIn: (isLoggedIn: boolean) => void;
};

// 백엔드 /login이 성공(2xx + ok)을 반환했을 때만 true로 바꾼다. 새로고침하면 초기화된다.
export const useAuthStore = create<AuthState>()((set) => ({
  isLoggedIn: false,
  setLoggedIn: (isLoggedIn) => set({ isLoggedIn }),
}));
