import type { Metadata } from "next";
import { Suspense } from "react";
import AdminMail from "@/components/admin/admin-mail";

export const metadata: Metadata = {
  title: "메일 관리 | CyanNium",
};

export default function AdminMailPage() {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6 px-6 py-8">
      <Suspense>
        <AdminMail />
      </Suspense>
    </main>
  );
}
