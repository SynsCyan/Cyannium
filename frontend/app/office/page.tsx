import type { Metadata } from "next";
import TeamOffice from "@/components/office/team-office";

export const metadata: Metadata = {
  title: "팀 오피스 | CyanNium",
};

// 팀원이 로그인하면 처음 보는 화면.
export default function OfficePage() {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-5 px-6 py-8">
      <TeamOffice />
    </main>
  );
}
