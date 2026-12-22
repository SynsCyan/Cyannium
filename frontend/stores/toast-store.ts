import { create } from "zustand";

type ToastState = {
  message: string | null;
  show: (message: string) => void;
  hide: () => void;
};

// 화면 오른쪽 아래에 잠깐 뜨는 안내 문구(예: "복사됨: ...")를 보관한다.
export const useToastStore = create<ToastState>()((set) => ({
  message: null,
  show: (message) => set({ message }),
  hide: () => set({ message: null }),
}));
