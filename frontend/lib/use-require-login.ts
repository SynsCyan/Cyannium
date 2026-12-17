"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/stores/auth-store";

// 저장된 로그인을 확인한 뒤에도 로그인 상태가 아니면 로그인 화면으로 보낸다.
export function useRequireLogin(): boolean {
  const router = useRouter();
  const isLoggedIn = useAuthStore((state) => state.isLoggedIn);
  const isReady = useAuthStore((state) => state.isReady);

  useEffect(() => {
    if (isReady && !isLoggedIn) router.replace("/login");
  }, [isReady, isLoggedIn, router]);

  return isLoggedIn;
}
