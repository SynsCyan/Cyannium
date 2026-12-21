import type { Metadata } from "next";
import AdminPersona from "@/components/admin/admin-persona";

export const metadata: Metadata = {
  title: "페르소나 관리 | CyanNium",
};

export default function AdminPersonaPage() {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6 px-6 py-8">
      <AdminPersona />
    </main>
  );
}
