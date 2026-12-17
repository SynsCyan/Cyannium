"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { getSupabase } from "@/lib/supabase";
import { useAuthStore } from "@/stores/auth-store";

export default function AuthCallback() {
  const router = useRouter();
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;

    async function finishLogin() {
      const supabase = getSupabase();
      if (!supabase) return false;
      // 주소에 담긴 인증 코드를 로그인으로 바꾼다. 여러 번 불러도 한 번만 처리된다.
      const { error } = await supabase.auth.initialize();
      if (error) return false;
      const { data } = await supabase.auth.getSession();
      return data.session !== null;
    }

    finishLogin()
      .catch(() => false)
      .then((ok) => {
        if (!active) return;
        if (!ok) {
          setFailed(true);
          return;
        }
        useAuthStore.getState().setLoggedIn(true);
        router.replace("/chat");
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
        구글 로그인을 완료하지 못했습니다. 다시 시도해 주세요.
      </p>
      <Button asChild>
        <Link href="/login">로그인 화면으로</Link>
      </Button>
    </>
  );
}
