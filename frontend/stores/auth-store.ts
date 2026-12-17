import { create } from "zustand";

type AuthState = {
  isLoggedIn: boolean;
  // 저장된 로그인을 확인했는지 여부. 확인 전에는 로그인 화면으로 보내지 않는다.
  isReady: boolean;
  setLoggedIn: (isLoggedIn: boolean) => void;
  setReady: () => void;
};

// 이메일 로그인은 백엔드 /login이 성공했을 때 true로 바꾸고, 새로고침하면 초기화된다.
// 구글 로그인은 AuthSync가 Supabase에 저장된 로그인을 읽어 새로고침해도 유지한다.
export const useAuthStore = create<AuthState>()((set) => ({
  isLoggedIn: false,
  isReady: false,
  setLoggedIn: (isLoggedIn) => set({ isLoggedIn }),
  setReady: () => set({ isReady: true }),
}));
