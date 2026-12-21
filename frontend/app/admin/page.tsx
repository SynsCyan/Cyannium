import type { Metadata } from "next";
import AdminTabs from "@/components/admin/admin-tabs";

export const metadata: Metadata = {
  title: "관리자 | CyanNium",
};

export default function AdminPage() {
  return (
    <main className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col gap-6 px-6 py-8">
      <h1 className="text-xl font-bold tracking-tight">관리자</h1>
      <AdminTabs />
    </main>
  );
}
