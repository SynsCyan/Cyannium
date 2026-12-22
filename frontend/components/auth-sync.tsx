"use client";

import { useEffect } from "react";
import { authFetch } from "@/lib/auth-fetch";
import { getSupabase } from "@/lib/supabase";
import { useAuthStore } from "@/stores/auth-store";

// Supabase에 저장된 로그인 상태를 auth-store에 반영한다.
export default function AuthSync() {
  const isLoggedIn = useAuthStore((state) => state.isLoggedIn);

  useEffect(() => {
    const { setLoggedIn, setReady } = useAuthStore.getState();
    const supabase = getSupabase();
    if (!supabase) {
      setReady();
      return;
    }

    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      if (session) setLoggedIn(true);
      else if (event === "SIGNED_OUT") setLoggedIn(false);
      setReady();
    });
    return () => data.subscription.unsubscribe();
  }, []);

  // 로그인하면 관리자인지 확인해 메뉴에 반영한다. 실패하면 관리자 메뉴를 숨긴다.
  useEffect(() => {
    if (!isLoggedIn) return;
    let active = true;
    authFetch("/me")
      .then(async (response) => {
        // 403은 허용되지 않은 구글 로그인이다. 로그인 상태로 두지 않는다.
        if (response.status === 403) {
          await getSupabase()?.auth.signOut({ scope: "local" });
          useAuthStore.getState().setLoggedIn(false);
        }
        return response.ok ? response.json() : null;
      })
      .catch(() => null)
      .then((user) => {
        if (active) useAuthStore.getState().setAdmin(user?.is_admin === true);
      });
    return () => {
      active = false;
    };
  }, [isLoggedIn]);

  return null;
}
