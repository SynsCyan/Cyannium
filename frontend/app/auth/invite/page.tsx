import type { Metadata } from "next";
import { Suspense } from "react";
import AuthInvite from "@/components/auth-invite";

export const metadata: Metadata = {
  title: "가입하기 | CyanNium",
};

// 관리자가 보낸 가입 링크가 여는 화면. 링크의 토큰을 확인하고 비밀번호를 정한다.
export default function AuthInvitePage() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 p-6">
      <Suspense>
        <AuthInvite />
      </Suspense>
    </main>
  );
}
