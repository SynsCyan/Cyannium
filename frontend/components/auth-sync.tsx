"use client";

import { useEffect } from "react";
import { getSupabase } from "@/lib/supabase";
import { useAuthStore } from "@/stores/auth-store";

// Supabase(구글) 로그인 상태를 auth-store에 반영한다.
export default function AuthSync() {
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

  return null;
}
