import type { Metadata } from "next";
import CsvUpload from "@/components/features/csv-upload";

export const metadata: Metadata = {
  title: "피처 작업 | CyanNium",
};

export default function FeaturesPage() {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-6 py-8">
      <h1 className="text-xl font-bold tracking-tight">피처 작업</h1>
      <CsvUpload />
    </main>
  );
}
