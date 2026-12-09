import { create } from "zustand";

type MailState = {
  open: boolean;
  setOpen: (open: boolean) => void;
};

export const useMailStore = create<MailState>()((set) => ({
  open: false,
  setOpen: (open) => set({ open }),
}));
