import type { Metadata } from "next";
import AdminDashboard from "@/components/admin/admin-dashboard";

export const metadata: Metadata = {
  title: "관리자 | CyanNium",
};

export default function AdminPage() {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-6 py-8">
      <h1 className="text-xl font-bold tracking-tight">관리자</h1>
      <AdminDashboard />
    </main>
  );
}
