"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { authFetch } from "@/lib/auth-fetch";
import { landingPath } from "@/lib/landing-path";
import { getSupabase } from "@/lib/supabase";
import { useAuthStore } from "@/stores/auth-store";

const FAILED = "구글 로그인을 완료하지 못했습니다. 다시 시도해 주세요.";

export default function AuthCallback() {
  const router = useRouter();
  // 실패하면 보여 줄 문구. null이면 아직 처리 중이다.
  const [failed, setFailed] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    let path = landingPath(null);

    // 성공하면 null, 실패하면 보여 줄 문구를 돌려준다.
    async function finishLogin(): Promise<string | null> {
      const supabase = getSupabase();
      if (!supabase) return FAILED;
      // 주소에 담긴 인증 코드를 로그인으로 바꾼다. 여러 번 불러도 한 번만 처리된다.
      const { error } = await supabase.auth.initialize();
      if (error) return FAILED;
      const { data } = await supabase.auth.getSession();
      if (data.session === null) return FAILED;
      // 구글 로그인은 허용된 계정만 쓸 수 있다. 백엔드가 거절하면 바로 로그아웃한다.
      const me = await authFetch("/me");
      if (me.status === 403) {
        const body = await me.json().catch(() => null);
        await supabase.auth.signOut({ scope: "local" });
        return body?.detail ?? "구글 로그인은 허용된 계정만 사용할 수 있습니다.";
      }
      if (me.ok) path = landingPath(await me.json());
      return null;
    }

    finishLogin()
      .catch(() => FAILED)
      .then((message) => {
        if (!active) return;
        if (message) {
          setFailed(message);
          return;
        }
        useAuthStore.getState().setLoggedIn(true);
        router.replace(path);
      });

    return () => {
      active = false;
    };
  }, [router]);

  if (!failed) {
    return (
      <p role="status" className="text-sm">
        로그인을 마무리하고 있습니다…
      </p>
    );
  }
  return (
    <>
      <p role="alert" className="text-destructive text-sm">
        {failed}
      </p>
      <Button asChild>
        <Link href="/login">로그인 화면으로</Link>
      </Button>
    </>
  );
}
