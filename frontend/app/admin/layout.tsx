import type { ReactNode } from "react";
import AdminGuard from "@/components/admin/admin-guard";

// /admin 아래 모든 화면은 관리자만 볼 수 있다.
export default function AdminLayout({ children }: { children: ReactNode }) {
  return <AdminGuard>{children}</AdminGuard>;
}
