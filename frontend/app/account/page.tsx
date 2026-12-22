import type { Metadata } from "next";
import AccountSettings from "@/components/account-settings";

export const metadata: Metadata = {
  title: "내 계정 | CyanNium",
};

// 로그인한 사람만 보는 개인 공간. 비밀번호를 바꾼다.
export default function AccountPage() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col gap-6 p-6">
      <AccountSettings />
    </main>
  );
}
