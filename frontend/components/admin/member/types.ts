import { authFetch } from "@/lib/auth-fetch";

// /admin/members 응답 구조. 키는 backend/spokes/admin/member/.../schema/member_schema.py와 일치해야 한다.
export type Member = {
  id: string;
  email: string;
  name: string;
  providers: string[];
  created_at: string;
  last_sign_in_at: string | null;
  confirmed: boolean;
  banned: boolean;
  is_admin: boolean;
};

export type MemberLog = {
  id: number;
  created_at: string;
  actor_email: string;
  action: string;
  target_email: string;
  result: string;
};

export type MemberAction = "ban" | "unban" | "delete";

export const ACTION_LABELS: Record<string, string> = { ban: "정지", unban: "정지 해제", delete: "삭제" };
export const RESULT_LABELS: Record<string, string> = { started: "결과 확인 필요", done: "완료", failed: "실패" };

const PROVIDER_LABELS: Record<string, string> = { google: "구글", email: "이메일" };

export function providerText(providers: string[]): string {
  return providers.map((provider) => PROVIDER_LABELS[provider] ?? provider).join(", ") || "-";
}

export function formatDate(value: string | null): string {
  return value
    ? new Date(value).toLocaleString("ko-KR", { dateStyle: "medium", timeStyle: "short" })
    : "-";
}

// 실패하면 화면에 보여 줄 문구를 담아 오류를 던진다.
export async function requestMembers<T>(path: string, method = "GET", body?: unknown): Promise<T> {
  let response: Response;
  try {
    response = await authFetch(`/admin/members${path}`, {
      method,
      headers: body === undefined ? undefined : { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new Error("백엔드 서버에 연결할 수 없습니다.");
  }
  const data = await response.json().catch(() => null);
  if (!response.ok || data === null) {
    throw new Error(typeof data?.detail === "string" ? data.detail : "회원 정보를 처리하지 못했습니다.");
  }
  return data as T;
}
