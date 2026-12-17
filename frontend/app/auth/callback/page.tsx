import type { Metadata } from "next";
import AuthCallback from "@/components/auth-callback";

export const metadata: Metadata = {
  title: "로그인 중 | CyanNium",
};

// 구글 로그인을 마치고 돌아오는 주소. Supabase의 Redirect URLs에 등록되어 있어야 한다.
export default function AuthCallbackPage() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 p-6">
      <AuthCallback />
    </main>
  );
}
