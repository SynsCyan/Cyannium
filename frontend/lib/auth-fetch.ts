import { apiUrl } from "@/lib/api";
import { getSupabase } from "@/lib/supabase";
import { useAuthStore } from "@/stores/auth-store";

// 로그인이 필요한 백엔드 API를 로그인 토큰과 함께 부른다.
export async function authFetch(
  path: string,
  init: RequestInit = {}
): Promise<Response> {
  const supabase = getSupabase();
  const { data } = (await supabase?.auth.getSession()) ?? { data: null };
  const headers = new Headers(init.headers);
  if (data?.session) {
    headers.set("Authorization", `Bearer ${data.session.access_token}`);
  }

  const response = await fetch(apiUrl(path), { ...init, headers });
  if (response.status === 401) {
    // 로그인이 만료되었으면 로그아웃 상태로 바꿔 로그인 화면으로 보낸다.
    await supabase?.auth.signOut({ scope: "local" });
    useAuthStore.getState().setLoggedIn(false);
  }
  return response;
}
