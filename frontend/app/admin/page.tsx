import type { Metadata } from "next";
import Link from "next/link";
import { Building2 } from "lucide-react";
import AdminTabs from "@/components/admin/admin-tabs";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "관리자 | CyanNium",
};

export default function AdminPage() {
  return (
    <main className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col gap-6 px-6 py-8">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-xl font-bold tracking-tight">관리자</h1>
        <Button variant="outline" size="lg" asChild>
          <Link href="/office">
            <Building2 aria-hidden="true" />
            사무실
          </Link>
        </Button>
      </div>
      <AdminTabs />
    </main>
  );
}
