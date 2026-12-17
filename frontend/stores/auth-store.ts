import { create } from "zustand";

type AuthState = {
  isLoggedIn: boolean;
  // 메뉴 표시용이다. 실제 권한은 백엔드가 요청마다 확인한다.
  isAdmin: boolean;
  // 저장된 로그인을 확인했는지 여부. 확인 전에는 로그인 화면으로 보내지 않는다.
  isReady: boolean;
  setLoggedIn: (isLoggedIn: boolean) => void;
  setAdmin: (isAdmin: boolean) => void;
  setReady: () => void;
};

// 이메일·구글 로그인 모두 Supabase에 저장되고, AuthSync가 읽어 새로고침해도 유지한다.
export const useAuthStore = create<AuthState>()((set) => ({
  isLoggedIn: false,
  isAdmin: false,
  isReady: false,
  setLoggedIn: (isLoggedIn) =>
    set(isLoggedIn ? { isLoggedIn } : { isLoggedIn, isAdmin: false }),
  setAdmin: (isAdmin) => set({ isAdmin }),
  setReady: () => set({ isReady: true }),
}));
