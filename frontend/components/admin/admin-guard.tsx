"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useRequireLogin } from "@/lib/use-require-login";
import { useAuthStore } from "@/stores/auth-store";

// 관리자가 아니면 팀 오피스로 보낸다. 관리자 데이터는 백엔드가 요청마다 따로 막는다.
export default function AdminGuard({ children }: { children: ReactNode }) {
  const router = useRouter();
  const isLoggedIn = useRequireLogin();
  const isAdmin = useAuthStore((state) => state.isAdmin);
  const isAdminChecked = useAuthStore((state) => state.isAdminChecked);

  useEffect(() => {
    if (isLoggedIn && isAdminChecked && !isAdmin) router.replace("/office");
  }, [isLoggedIn, isAdminChecked, isAdmin, router]);

  if (!isLoggedIn || !isAdmin) return null;
  return children;
}
